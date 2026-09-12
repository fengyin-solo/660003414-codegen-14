<template>
  <div class="bg-slate-800 rounded-lg p-4 border border-slate-700">
    <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
      <div>
        <h3 class="text-sm font-bold text-slate-400">语系迁徙剧场</h3>
        <p class="text-xs text-slate-500 mt-0.5">代表词「母亲」*mātér 随印欧语系迁徙的六千年演变史诗</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-xs text-slate-500 mr-1">第 {{ currentStep + 1 }} 幕 / 共 {{ MIGRATION_STEPS.length }} 幕</span>
        <button @click="prev" :disabled="currentStep === 0"
          class="px-2.5 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed">⏮ 上一步</button>
        <button @click="togglePlay"
          class="px-3 py-1 text-xs rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold">{{ playing ? '⏸ 暂停' : '▶ 播放' }}</button>
        <button @click="next" :disabled="isLast"
          class="px-2.5 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed">下一步 ⏭</button>
        <button @click="reset" title="回到第一幕"
          class="px-2.5 py-1 text-xs rounded bg-slate-700 hover:bg-slate-600">⟳</button>
      </div>
    </div>
    <div class="grid lg:grid-cols-3 gap-4">
      <div class="lg:col-span-2">
        <svg ref="svgRef" class="w-full bg-slate-900 rounded" style="height:480px"></svg>
        <div class="flex justify-between mt-2 px-1">
          <button v-for="s in MIGRATION_STEPS" :key="s.id" @click="jumpTo(s.id)" class="flex flex-col items-center gap-1">
            <span class="w-3 h-3 rounded-full border-2 transition-all duration-300" :style="dotStyle(s.id)"></span>
            <span class="text-[10px]" :class="s.id === currentStep ? 'text-slate-200 font-bold' : 'text-slate-500'">{{ s.era }}</span>
          </button>
        </div>
      </div>
      <div class="space-y-3">
        <div class="bg-slate-900 rounded p-3 border border-slate-700">
          <div class="flex items-center gap-2 mb-1">
            <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: STEP_COLORS[currentStep] }"></span>
            <span class="text-xs text-slate-500">{{ stepInfo.era }}</span>
          </div>
          <div class="font-bold text-cyan-400">{{ stepInfo.title }}</div>
          <div class="text-xs text-amber-400 mt-1">⚑ {{ stepInfo.event }}</div>
          <p class="text-xs text-slate-400 mt-2 leading-relaxed">{{ stepInfo.description }}</p>
        </div>
        <div class="bg-slate-900 rounded p-3 border border-slate-700">
          <h4 class="text-xs font-bold text-slate-400 mb-2">本幕登场</h4>
          <div class="space-y-1.5">
            <div v-for="n in newNodes" :key="n.id" class="flex items-center justify-between text-xs bg-slate-800 rounded px-2 py-1.5">
              <div>
                <div class="text-slate-200">{{ n.name }}</div>
                <div class="text-[10px] text-slate-500">{{ n.region }}</div>
              </div>
              <span class="font-mono font-bold" :style="{ color: STEP_COLORS[n.step] }">{{ n.word }}</span>
            </div>
          </div>
        </div>
        <div class="bg-slate-900 rounded p-3 border border-slate-700">
          <h4 class="text-xs font-bold text-slate-400 mb-2">代表词演变链</h4>
          <div v-if="chain.length" class="space-y-1">
            <template v-for="(n, i) in chain" :key="n.id">
              <div class="flex items-center gap-2 text-xs">
                <span class="w-2 h-2 rounded-full flex-shrink-0" :style="{ backgroundColor: STEP_COLORS[n.step] }"></span>
                <span class="font-mono font-bold" :style="{ color: STEP_COLORS[n.step] }">{{ n.word }}</span>
                <span class="text-slate-500">{{ n.name }}</span>
              </div>
              <div v-if="i < chain.length - 1" class="text-slate-600 text-[10px] pl-0.5 leading-none">↓</div>
            </template>
          </div>
          <p v-else class="text-xs text-slate-500 leading-relaxed">点击图中任意语言节点，高亮其祖语传承路径，并追溯代表词如何一步步演变至今。</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import * as d3 from 'd3'
import {
  MIGRATION_STEPS, MIGRATION_NODES, STEP_COLORS,
  nodesUpToStep, newNodesAtStep, wordChainTo,
} from '../mock/migration'
import type { MigrationNode } from '../types'

interface Pt { x: number; y: number }

const SVG_H = 480
const svgRef = ref<SVGSVGElement | null>(null)
const currentStep = ref(0)
const playing = ref(false)
const selectedId = ref<string | null>(null)
let timer: number | undefined
let positions = new Map<string, Pt>()

const stepInfo = computed(() => MIGRATION_STEPS[currentStep.value])
const newNodes = computed(() => newNodesAtStep(currentStep.value))
const chain = computed(() => (selectedId.value ? wordChainTo(selectedId.value) : []))
const isLast = computed(() => currentStep.value >= MIGRATION_STEPS.length - 1)

//  tidy 树布局：x 按叶节点加权中位（同幕不重叠、连线不交叉），y 按幕次（时间轴）
function computeLayout(width: number) {
  const children = new Map<string, string[]>()
  MIGRATION_NODES.forEach(n => {
    if (n.parent) {
      const arr = children.get(n.parent) || []
      arr.push(n.id)
      children.set(n.parent, arr)
    }
  })
  const leaves = (id: string): number => {
    const ch = children.get(id)
    return ch && ch.length ? ch.reduce((s, c) => s + leaves(c), 0) : 1
  }
  const margin = { left: 56, right: 56, top: 34, bottom: 26 }
  const maxStep = MIGRATION_STEPS.length - 1
  const total = leaves('pie')
  const pos = new Map<string, Pt>()
  const assign = (id: string, start: number): number => {
    const node = MIGRATION_NODES.find(n => n.id === id)!
    const ch = children.get(id) || []
    let center: number
    if (!ch.length) {
      center = start + 0.5
    } else {
      let s = start
      const cs: number[] = []
      ch.forEach(c => { cs.push(assign(c, s)); s += leaves(c) })
      center = (cs[0] + cs[cs.length - 1]) / 2
    }
    pos.set(id, {
      x: margin.left + (center / total) * (width - margin.left - margin.right),
      y: margin.top + (node.step / maxStep) * (SVG_H - margin.top - margin.bottom),
    })
    return center
  }
  assign('pie', 0)
  positions = pos
}

function linkPath(a: Pt, b: Pt) {
  const my = (a.y + b.y) / 2
  return `M${a.x},${a.y}C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`
}

function render(animate = true) {
  const svgEl = svgRef.value
  if (!svgEl || !positions.size) return
  const svg = d3.select(svgEl)
  const dur = animate ? 750 : 0
  const maybe = (sel: any) => (dur ? sel.transition().duration(dur).ease(d3.easeCubicOut) : sel)
  const visible = nodesUpToStep(currentStep.value)
  const visIds = new Set(visible.map(n => n.id))
  const links = visible.filter(n => n.parent && visIds.has(n.parent))
  const hl = new Set(chain.value.map(n => n.id))
  const inChainLink = (d: MigrationNode) => hl.size > 0 && hl.has(d.id) && hl.has(d.parent!)

  // 年代参考线
  const axis = svg.selectAll('g.axis').data([0]).join('g').attr('class', 'axis')
  axis.selectAll('*').remove()
  MIGRATION_STEPS.forEach(s => {
    const ref = MIGRATION_NODES.find(n => n.step === s.id)!
    const y = positions.get(ref.id)!.y
    const g = axis.append('g')
    g.append('line')
      .attr('x1', 8).attr('x2', (svgEl.getBoundingClientRect().width || 700) - 8)
      .attr('y1', y).attr('y2', y)
      .attr('stroke', '#334155').attr('stroke-dasharray', '2,4').attr('opacity', 0.6)
    g.append('text').attr('x', 12).attr('y', y - 6).attr('font-size', 9).attr('fill', '#64748b').text(s.era)
  })

  // 迁徙连线：从父节点位置生长出来
  const linkSel = svg.selectAll('path.mig-link').data(links, (d: any) => d.id)
  const linkExit = linkSel.exit() as any
  if (dur) linkExit.transition().duration(dur).style('opacity', 0).remove()
  else linkExit.remove()
  const linkEnter = linkSel.enter().append('path')
    .attr('class', 'mig-link')
    .attr('fill', 'none')
    .attr('d', (d: MigrationNode) => { const p = positions.get(d.parent!)!; return linkPath(p, p) })
    .attr('opacity', 0)
  maybe(linkEnter.merge(linkSel as any))
    .attr('d', (d: MigrationNode) => linkPath(positions.get(d.parent!)!, positions.get(d.id)!))
    .attr('stroke', (d: MigrationNode) => inChainLink(d) ? '#fbbf24' : STEP_COLORS[d.step])
    .attr('stroke-width', (d: MigrationNode) => inChainLink(d) ? 3 : 1.5)
    .attr('opacity', (d: MigrationNode) => hl.size ? (inChainLink(d) ? 1 : 0.12) : 0.55)

  // 语言节点：从父节点位置淡入并移动到目标位置
  const nodeSel = svg.selectAll('g.mig-node').data(visible, (d: any) => d.id)
  const nodeExit = nodeSel.exit() as any
  if (dur) {
    nodeExit.transition().duration(dur)
      .attr('transform', (d: MigrationNode) => {
        const p = (d.parent && positions.get(d.parent!)) || positions.get(d.id)!
        return `translate(${p.x},${p.y})`
      })
      .style('opacity', 0).remove()
  } else nodeExit.remove()
  const nodeEnter = nodeSel.enter().append('g')
    .attr('class', 'mig-node')
    .attr('transform', (d: MigrationNode) => {
      const p = (d.parent && positions.get(d.parent!)) || positions.get(d.id)!
      return `translate(${p.x},${p.y})`
    })
    .style('opacity', 0)
    .style('cursor', 'pointer')
    .on('click', (_e: any, d: any) => {
      selectedId.value = selectedId.value === d.id ? null : d.id
    })
  nodeEnter.append('circle')
  nodeEnter.append('text').attr('class', 'lbl-name')
  nodeEnter.append('text').attr('class', 'lbl-word')
  nodeEnter.append('title').text((d: MigrationNode) => `${d.name} · ${d.region}\n${d.word} — ${d.gloss}`)

  const nodeAll = nodeEnter.merge(nodeSel as any) as any
  maybe(nodeAll)
    .attr('transform', (d: MigrationNode) => {
      const p = positions.get(d.id)!
      return `translate(${p.x},${p.y})`
    })
    .style('opacity', (d: MigrationNode) => (hl.size && !hl.has(d.id) ? 0.18 : 1))
  nodeAll.select('circle')
    .attr('r', (d: MigrationNode) => d.id === 'pie' ? 13 : d.step === MIGRATION_STEPS.length - 1 ? 10 : 8)
    .attr('fill', (d: MigrationNode) => STEP_COLORS[d.step])
    .attr('stroke', (d: MigrationNode) => hl.has(d.id) ? '#fbbf24' : '#1e293b')
    .attr('stroke-width', (d: MigrationNode) => hl.has(d.id) ? 3 : 1.5)
  nodeAll.select('text.lbl-name')
    .attr('text-anchor', 'middle').attr('dy', -16).attr('font-size', 10).attr('fill', '#e2e8f0')
    .text((d: MigrationNode) => d.name)
  nodeAll.select('text.lbl-word')
    .attr('text-anchor', 'middle').attr('dy', 22).attr('font-size', 10)
    .attr('font-family', 'monospace').attr('font-weight', 'bold')
    .attr('fill', (d: MigrationNode) => STEP_COLORS[d.step])
    .text((d: MigrationNode) => d.word)
}

function dotStyle(id: number) {
  const passed = id <= currentStep.value
  return {
    backgroundColor: passed ? STEP_COLORS[id] : 'transparent',
    borderColor: passed ? STEP_COLORS[id] : '#475569',
    transform: id === currentStep.value ? 'scale(1.4)' : 'scale(1)',
  }
}

function pause() {
  playing.value = false
  if (timer !== undefined) { clearInterval(timer); timer = undefined }
}
function play() {
  if (isLast.value) currentStep.value = 0
  selectedId.value = null
  playing.value = true
  timer = window.setInterval(() => {
    if (currentStep.value < MIGRATION_STEPS.length - 1) currentStep.value++
    else pause()
  }, 3000)
}
function togglePlay() { playing.value ? pause() : play() }
function prev() { pause(); if (currentStep.value > 0) currentStep.value-- }
function next() { pause(); if (!isLast.value) currentStep.value++ }
function reset() { pause(); selectedId.value = null; currentStep.value = 0 }
function jumpTo(id: number) { pause(); currentStep.value = id }

watch(currentStep, () => {
  const sel = MIGRATION_NODES.find(n => n.id === selectedId.value)
  if (sel && sel.step > currentStep.value) selectedId.value = null
  render()
})
watch(selectedId, () => render(false))

function init() {
  if (!svgRef.value) return
  computeLayout(svgRef.value.getBoundingClientRect().width || 700)
  render(false)
}
onMounted(() => {
  setTimeout(init, 60)
  window.addEventListener('resize', init)
})
onBeforeUnmount(() => {
  pause()
  window.removeEventListener('resize', init)
})
</script>

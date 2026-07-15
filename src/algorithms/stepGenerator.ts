/**
 * HBase 架构总览 — 步骤生成器
 *
 * 动画展示 HBase 核心组件（Client / ZooKeeper / HMaster / RegionServer / HDFS）
 * 的静态拓扑关系，以及一次写请求穿过各组件的交互时序。
 */
import type { Step, VisualElement, VariableState } from '../types'

/** 架构总览伪代码 */
export const TEMPLATE_CODE = `// HBase 写请求的端到端时序
public Result put(Put put) {
    // 1. Client 定位 Region 所在 RegionServer
    RegionInfo region = locateRegion(put.getRow());
    RegionServer rs = metaCache.get(region);

    // 2. RegionServer 接收请求
    WAL wal = rs.getWAL(region);
    wal.append(put);            // 先写 WAL（预写日志）

    // 3. 写入 MemStore
    MemStore memstore = rs.getMemStore(region);
    memstore.add(put);

    // 4. 异步 flush 到 HDFS（HFile）
    if (memstore.isFull()) {
        flushToHDFS(memstore);  // 生成 HFile，存入 HDFS
    }

    return Result.success;
}`

// 画布布局常量
const LAYOUT = {
  client: { x: 60, y: 200, w: 130, h: 70, label: 'Client' },
  zookeeper: { x: 280, y: 60, w: 160, h: 70, label: 'ZooKeeper' },
  hmaster: { x: 280, y: 200, w: 160, h: 70, label: 'HMaster' },
  regionserver: { x: 520, y: 130, w: 190, h: 80, label: 'RegionServer' },
  hdfs: { x: 790, y: 200, w: 130, h: 70, label: 'HDFS' },
}

function makeElements(highlight?: string): VisualElement[] {
  const mk = (
    key: keyof typeof LAYOUT,
    type: string,
    state: string
  ): VisualElement => {
    const l = LAYOUT[key]
    return {
      id: key,
      type,
      label: l.label,
      x: l.x,
      y: l.y,
      width: l.w,
      height: l.h,
      state: key === highlight ? 'active' : state,
    }
  }
  return [
    mk('client', 'client', 'idle'),
    mk('zookeeper', 'zk', 'idle'),
    mk('hmaster', 'master', 'idle'),
    mk('regionserver', 'rs', 'idle'),
    mk('hdfs', 'hdfs', 'idle'),
  ]
}

const BASE_VARS: VariableState[] = [
  { name: 'region', value: 'TableA-Region1', line: 3, type: 'RegionInfo' },
  { name: 'rs', value: 'RS-2', line: 4, type: 'RegionServer' },
]

export function generateSteps(): Step[] {
  const steps: Step[] = []
  let idx = 0

  const push = (
    desc: string,
    line: number,
    vars: VariableState[],
    elements: VisualElement[],
    arrows: { from: string; to: string; label?: string }[] = [],
    actionLabel?: string,
    statusText?: string
  ) => {
    steps.push({
      index: idx++,
      description: desc,
      currentLine: line,
      variables: vars,
      elements,
      connections: arrows.map((a, i) => ({
        id: `arrow-${i}`,
        fromId: a.from,
        toId: a.to,
        kind: 'arrow' as const,
        label: a.label,
      })),
      annotations: [],
      actionLabel,
      statusText: statusText ?? desc,
    })
  }

  // 步骤 0：静态拓扑总览
  push(
    'HBase 核心组件：Client / ZooKeeper / HMaster / RegionServer / HDFS',
    0,
    [],
    makeElements(),
    [
      { from: 'client', to: 'zookeeper', label: '寻址/状态' },
      { from: 'client', to: 'regionserver', label: '数据读写' },
      { from: 'hmaster', to: 'regionserver', label: '分配/管理' },
      { from: 'hmaster', to: 'zookeeper', label: '注册/选举' },
      { from: 'regionserver', to: 'hdfs', label: '存储' },
    ],
    'OVERVIEW',
    '架构总览'
  )

  // 步骤 1：Client 定位 Region
  push(
    'Client 发起写请求，先定位 RowKey 所属 Region 及其 RegionServer',
    3,
    [{ ...BASE_VARS[0] }],
    makeElements('client'),
    [{ from: 'client', to: 'regionserver', label: '1.定位' }],
    'LOCATE',
    'Client 定位 Region'
  )

  // 步骤 2：RegionServer 接收
  push(
    '请求到达 RegionServer，准备写入',
    5,
    BASE_VARS,
    makeElements('regionserver'),
    [{ from: 'client', to: 'regionserver', label: '2.发送 Put' }],
    'RECEIVE',
    'RegionServer 接收'
  )

  // 步骤 3：写 WAL
  push(
    '先写 WAL 预写日志，保证宕机可恢复',
    6,
    [{ name: 'wal', value: 'edits.log', line: 6, type: 'WAL' }],
    makeElements('regionserver'),
    [],
    'WAL',
    '写 WAL'
  )

  // 步骤 4：写 MemStore
  push(
    '写入 MemStore（内存有序结构，CellSkipListSet）',
    9,
    [
      { name: 'memstore', value: '[row1, row3]', line: 9, type: 'MemStore' },
      { name: 'memstore.size', value: '64MB / 128MB', line: 9 },
    ],
    makeElements('regionserver'),
    [],
    'MEMSTORE',
    '写 MemStore'
  )

  // 步骤 5：异步 flush
  push(
    'MemStore 满触发 flush，生成 HFile 持久化到 HDFS',
    12,
    [
      { name: 'memstore.size', value: '128MB (满)', line: 11 },
      { name: 'hfile', value: '/hdfs/.../HFile-1', line: 12, type: 'HFile' },
    ],
    makeElements('regionserver'),
    [{ from: 'regionserver', to: 'hdfs', label: '3.flush HFile' }],
    'FLUSH',
    'Flush 到 HDFS'
  )

  // 步骤 6：完成
  push(
    '写入完成：数据已落盘，WAL 保证持久性',
    14,
    [
      { name: 'result', value: 'success', line: 14 },
      { name: 'wal', value: 'edits.log (持久)', line: 6 },
    ],
    makeElements().map((e) => ({ ...e, state: e.id === 'hdfs' ? 'done' : e.state })),
    [{ from: 'regionserver', to: 'hdfs', label: '已落盘' }],
    'DONE',
    '写入完成'
  )

  return steps
}

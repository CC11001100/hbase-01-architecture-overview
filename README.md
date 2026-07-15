# 01. HBase 架构总览 - 动画演示

> HBase 动画演示矩阵知识点 #01

本仓库用动画演示 HBase 的整体架构，展示 Client / ZooKeeper / HMaster / RegionServer / HDFS 五大核心组件的拓扑关系，以及一次写请求穿过各组件的端到端交互时序。

## 在线演示

👉 [https://cc11001100.github.io/hbase-01-architecture-overview/](https://cc11001100.github.io/hbase-01-architecture-overview/)

## 演示内容

- **静态拓扑**：五大组件的职责与连接关系
- **写时序**：Client 定位 Region → RegionServer 接收 → 写 WAL → 写 MemStore → flush 到 HDFS
- 每一步同步高亮对应伪代码行与变量状态

## 本地开发

```bash
npm install
npm run dev      # 本地预览 (端口 54301)
npm test         # 运行测试
npm run build    # 构建生产包
```

## 键盘快捷键

- `←` / `→` 上一步 / 下一步
- `Space` 播放 / 暂停
- `R` 重置

## 知识点矩阵

本仓库属于 [HBase 动画演示矩阵](https://github.com/CC11001100/hbase-index) 的「架构总览」分类第 01 项。
返回导航站：[HBase Hub](https://cc11001100.github.io/hbase-hub/)

## License

MIT

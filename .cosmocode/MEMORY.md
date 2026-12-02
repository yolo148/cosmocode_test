# 用户指令记忆

本文件记录了用户的指令、偏好和教导，用于在未来的交互中提供参考。

## 条目

[静态站点启动方式]
- Date: 2026-12-02
- Context: Agent 在部署「情绪表情包生成器」静态网页时发现
- Category: 运维部署
- Instructions:
  - 纯静态项目（index.html + styles.css + app.js），无构建步骤、无外部依赖
  - 预览命令：`node /tmp/codingmatrix-project-tpl/.ai-ready/tools/serve-preview.mjs 8000 /workspace`
  - 默认端口 8000，根路径 `/` 直接返回首页

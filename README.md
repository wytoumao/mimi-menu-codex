# 咪咪家庭菜单（Codex版）

## 本地运行

```bash
npm install
npm run dev
```

访问：
- 点单页：`/`
- 管理后台：`/admin`

## 环境变量

创建 `.env.local`：

```env
ADMIN_PASSWORD=your_admin_password
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/xxx/yyy
```

## 部署

推荐 Vercel，一键导入 GitHub 仓库后配置自定义域名 `menu2.bolab.dev`。

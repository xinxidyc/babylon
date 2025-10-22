# Babylon 3D 休闲小游戏

## 项目简介

这是一个基于 Babylon.js 框架开发的3D休闲小游戏项目，结合了 Vue 3 和 TypeScript 技术栈。项目提供了丰富的多媒体体验和3D交互功能。

## 主要功能

🎵 **音乐播放** - 内置音乐播放器，支持在3D环境中享受音乐  
🎙️ **播客收听** - 支持播客内容播放和管理  
🖼️ **图片浏览** - 3D场景中的图片展示和浏览功能  
🎬 **视频播放** - 支持视频内容在3D环境中播放  
🎨 **3D物体设计** - 提供3D建模和物体设计工具  
🎮 **3D交互** - 丰富的3D场景交互体验  

## 技术栈

- **前端框架**: Vue 3 + TypeScript
- **3D引擎**: Babylon.js 6.14.2
- **构建工具**: Vite
- **UI组件**: Ant Design Vue
- **样式处理**: Less
- **其他**: Vue Router, Axios

## 本地部署

### 环境要求

- Node.js (推荐 16+ 版本)
- Yarn 包管理器

### 安装步骤

1. **克隆项目**
   ```bash
   git clone https://github.com/xinxidyc/babylon.git
   ```

2. **进入项目目录**
   ```bash
   cd babylon
   ```

3. **安装依赖**
   ```bash
   yarn install
   ```

4. **启动开发服务器**
   ```bash
   yarn dev
   ```

5. **访问应用**
   
   打开浏览器访问 `http://localhost:5173` (默认端口)

## 构建部署

```bash
# 构建生产版本
yarn build

# 预览构建结果
yarn preview
```

## 项目结构

```
babylon/
├── src/                # 源代码目录
├── components/         # Vue 组件
├── public/            # 静态资源
├── package.json       # 项目配置
└── README.md         # 项目说明
```

## 依赖说明

### 核心依赖
- **@babylonjs/core** - Babylon.js 核心库
- **@babylonjs/gui** - Babylon.js GUI 系统
- **@babylonjs/loaders** - 模型加载器
- **@babylonjs/materials** - 材质库
- **vue** - Vue 3 框架
- **ant-design-vue** - UI 组件库

### 开发依赖
- **vite** - 构建工具
- **typescript** - TypeScript 支持
- **vue-tsc** - Vue TypeScript 编译器

## 浏览器支持

支持所有现代浏览器，推荐使用：
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 贡献指南

欢迎提交 Issue 和 Pull Request 来帮助改进项目！

## 许可证

本项目采用 MIT 许可证，详情请查看 LICENSE 文件。

---

🎮 享受您的3D游戏体验！

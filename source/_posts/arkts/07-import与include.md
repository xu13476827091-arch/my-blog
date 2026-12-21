---
title: import 与 include
date: 2026-12-16
tags:
  - ArkTS
categories:
  - 博客素材
---


## 作用相近

C：

```c
#include <stdio.h>
```

ArkTS / TypeScript：

```ts
import { AlertDialog } from '@kit.ArkUI'
import media from '@ohos.multimedia.media'
```

两者都是让当前文件能够使用外部代码。

## 区别

| C 的 `#include` | ArkTS 的 `import` |
| --- | --- |
| 预处理器完成 | 模块系统完成 |
| 把头文件内容包含到当前文件 | 引入模块导出的内容 |
| 不能只取其中一个声明 | 可以按名称导入部分内容 |
| 用 `<>` 或 `""` 查找头文件 | 用 `@` 包名或相对路径查找模块 |
| 没有模块作用域 | 有模块作用域 |
| 常见内容是函数声明、宏、结构体 | 常见内容是类型、函数、组件、对象 |

## 命名导入和默认导入

```ts
import { AlertDialog } from '@kit.ArkUI'
```

`{ AlertDialog }` 是命名导入，只取这个导出。

```ts
import media from '@ohos.multimedia.media'
```

`media` 是默认导出。

## 一句话

> C 的 `#include` 是把头文件内容包含进来，ArkTS 的 `import` 是从模块里取出导出的内容。

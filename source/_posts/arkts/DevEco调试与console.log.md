---
title: DevEco 调试与 console.log
date: 2026-12-16
tags:
  - ArkTS
  - DevEco
categories:
  - 博客素材
---


> 记录时间：2026-12-16
> 关键词：console.log、DevEco Studio、PreviewerLog、Log、Hilog、调试

## 一、console.log 是什么

`console.log` 是运行环境提供的调试输出函数：

- 不是 TypeScript 语法；
- 不需要 import；
- 可以写在 `.ts` 或 `.ets` 文件里；
- 日志只给开发者看，不会显示在 App 页面上。

```ts
console.log('hello')
console.log('ken', n3)
```

多个参数会用空格隔开：

```text
ken 53.5
```

## 二、多条日志示例

```ts
let n1: number = 10
let n2: number = 43.5
let n3 = n1 + n2
console.log('ken', n3) // ken 53.5

let b1: number = 0o17
let b2: number = 0x17
let b3: number = 0b1111
console.log('ken', b1, b2, b3) // ken 15 23 15

let bFlag: boolean = true
let bFlag2: boolean = false
let bFlag3: boolean = false
console.log('ken', bFlag, bFlag2) // ken true false
```

`console.log` 没有可以继续使用的返回值，所以不要写：

```ts
let result = console.log('hello') // 没有返回值
```

## 三、不同的日志级别

| 方法 | 用途 |
| --- | --- |
| `console.log()` | 普通日志 |
| `console.info()` | 提示信息 |
| `console.warn()` | 警告 |
| `console.error()` | 错误 |
| `console.debug()` | 调试信息 |

```ts
console.warn('这是一个警告')
console.error('这是一个错误')
```

## 四、打印对象和数组

```ts
console.log([1, 2, 3])
console.log({ name: 'x' })
```

对象在日志里有时显示不直观，可以先用 `JSON.stringify`：

```ts
console.log(JSON.stringify({ name: 'x' }))
```

## 五、其他 Console 方法

浏览器 DevTools 中常用：

```ts
console.table([{ name: 'A' }, { name: 'B' }])
console.time('循环')
for (let i = 0; i < 100000; i++) {}
console.timeEnd('循环')
```

| 方法 | 作用 |
| --- | --- |
| `console.table()` | 表格显示 |
| `console.time()` / `timeEnd()` | 计时 |
| `console.count()` | 计数 |
| `console.trace()` | 调用栈 |
| `console.group()` / `groupEnd()` | 分组 |
| `console.assert()` | 条件不满足时输出错误 |

在 ArkTS / DevEco 中，主要使用 `log`、`info`、`warn`、`error` 就足够，其他方法以浏览器 DevTools 的体验为主。

## 六、不要拿 console.log 当页面显示

- 用户看不到日志；
- 页面显示要用 `Text` 组件；
- 弹窗提示用 `AlertDialog` 或 Toast；
- Vue 项目里的 UI 提示用 `ElMessage`；
- `console.log` 只适合开发调试。

## 七、DevEco Studio 中日志看哪里

这是这次最容易混淆的地方。

| 运行方式 | 日志位置 |
| --- | --- |
| Previewer 预览 | 底部 **PreviewerLog** |
| 模拟器或真机运行 | 底部 **Log** 或 **Hilog** |

### Previewer

- 点击页面按钮后，`console.log` 会输出到 PreviewerLog；
- 如果 Previewer 编译失败，页面代码不会执行，也就没有日志；
- `PreviewerLog` 里看到的红色编译错误，不等于程序运行结果。

### 模拟器 / 真机

点击底部 **Log**：

1. 选择设备；
2. 选择 `All logs of selected app`；
3. 搜索 `ken`；
4. 运行应用并点击按钮；
5. 查看日志。

老师截图里那种带 `Huawei_Phone_Next`、进程号和时间戳的输出，是在 **Log** 面板里看到的。

### 没有模拟器怎么办

当前机器检查过：

```text
VirtualizationFirmwareEnabled = False
```

CPU 虚拟化没有开启，模拟器可能卡或启动失败。学习 ArkUI 基础时直接用 Previewer 即可；以后需要模拟器时，再进 BIOS 开启 Intel Virtualization Technology。

模拟器镜像也不是所有华为机型都有。DevEco 当前只显示了 Mate 90 Pro，它是本机 SDK 提供的模拟器模板，不是必须购买的设备型号。

## 八、实际调试案例

### 案例 1：日志没有输出

原因：

```text
Previewer 构建失败
```

错误代码没有执行，所以 `console.log` 不会运行。先解决编译错误，再点击按钮。

### 案例 2：按钮点击后没有日志

检查：

- 是否先点击了按钮；
- `console.log` 是否写在 `onClick` 里面；
- 是否点了 Previewer 的刷新按钮；
- 是否看的是 PreviewerLog，而不是 Log。

## 九、常见误区

1. `console.log` 写出来的内容不会出现在 App 页面里；
2. `console.log` 不是只能打印字符串，数字、布尔、数组、对象都可以；
3. 多个参数用逗号分隔，比用 `+` 拼接更清楚；
4. 对象显示不直观时用 `JSON.stringify`；
5. 有编译错误时日志不可能正常执行；
6. PreviewerLog 和 Log 不是同一个面板。

## 十、适合拆成的博客选题

1. **console.log 不只是打印：前端调试常用 Console 方法**
2. **DevEco Studio 调试：PreviewerLog 和 Log 到底看哪个**
3. **Vue 和 ArkTS 的调试方式对比：ElMessage、console.log、Log**

## 十一、一句话总结

> `console.log` 是开发阶段的调试输出工具，不是页面显示组件；在 DevEco 里，Previewer 看 PreviewerLog，模拟器或真机看 Log，编译失败时先修代码，再谈日志。

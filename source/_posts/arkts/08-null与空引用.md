---
title: null 与空引用
date: 2026-12-16
tags:
  - ArkTS
categories:
  - 博客素材
---

## 导读

- **概念**：`null` 表示变量还没有引用任何对象；把类型写成 `类型 | null` 后，编译器会提醒使用前先判空。
- **关系**：和[联合类型](06-联合类型.md)里的 `类型 | null` 写法配套，也承接[变量未初始化](04-变量未初始化.md)里“使用前要有值”的规则；对象本身来自[类与对象](类与对象.md)。
- **意义**：强制在调用前判断是否为空，避免 C 里空指针解引用那样在运行时崩溃；`?.` 可以让“为空就不调用”的写法更短。

## 先看 C 的写法

```c
struct AVPlayer *avPlayer = NULL;
avPlayer->play();          // 空指针解引用，可能崩溃

if (avPlayer != NULL) {
    avPlayer->play();      // 先判断再调用
}
```

C 的指针可以是 `NULL`，直接解引用是未定义行为；正确做法是先判断。ArkTS 对应写法：

```ts
import media from '@ohos.multimedia.media'

let avPlayer: media.AVPlayer | null = null
avPlayer.play() // 报错：此时 avPlayer 可能为 null
```

`media.AVPlayer` 是媒体播放器对象类型，`avPlayer` 的类型是 `media.AVPlayer | null`：要么是一个播放器对象，要么是 `null`。现在它是 `null`，还没有引用对象，所以不能直接调用 `play()`，编辑器会标出波浪线。

## 先判空再调用

```ts
if (avPlayer !== null) {
  avPlayer.play()
}
```

或者用可选链：

```ts
avPlayer?.play()
```

- `!== null` 表示判断不为空，只有不为空才执行 `play()`；
- `?.` 表示“对象不为空才调用方法”；为空时什么也不做，不会执行 `play()`，也没有输出。

在 `if (avPlayer !== null)` 的分支里，编译器知道 `avPlayer` 不是 `null`，所以可以安全调用；出了这个分支，使用前仍要重新判断。`null` 和 `undefined` 都表示“没有值”，但来源不同：变量没初始化见[变量未初始化](04-变量未初始化.md)，`null` 常用于主动表示“还没有对象”。

## 预期输出

```ts
import media from '@ohos.multimedia.media'

let player: media.AVPlayer | null = null
console.log(player === null) // true
if (player !== null) {
  player.play()
} else {
  console.log('还没有创建播放器')
}
```

日志区输出：

```text
true
还没有创建播放器
```

注意：上面只演示类型和判断，真正要播放还需要创建播放器并准备媒体资源。

## 创建 AVPlayer（课堂示例）

```ts
import media from '@ohos.multimedia.media'

let avPlayer: media.AVPlayer | null = null

media.createAVPlayer((err, player) => {
  if (player) {
    avPlayer = player
    avPlayer.play()
  }
})
```

`createAVPlayer` 创建成功后，回调里的 `player` 才有对象；先判断它不是空，再赋给 `avPlayer` 并调用 `play()`。这里的 `import` 写法见[import 与 include](07-import与include.md)。具体 API 参数和播放效果会随 SDK、设备、媒体资源变化，需要结合当前 SDK 验证。

## 和 C 的关键区别

| C | ArkTS |
| --- | --- |
| 指针可以为 `NULL` | 对象引用可以为 `null`，但要写进 `类型 \| null` |
| 解引用空指针是未定义行为 | 直接对可能为 `null` 的引用调用方法会编译报错 |
| `avPlayer->play()` | `avPlayer.play()` |
| 有 `&`、`*`、指针运算 | 没有指针运算，不用 `&`、`*` |
| 用 `malloc`/`free` 管理内存 | 对象由运行时管理，不需要手动释放 |

C 的空指针检查是运行时行为，忘了检查可能直接崩溃；ArkTS 对 `类型 | null` 的变量会先做类型检查，提醒你必须判空。不过 `?.` 只是“为空就跳过”，不会替你创建播放器，也不保证对象一定可用。

## 新人常见错误

- 写成 `let avPlayer: media.AVPlayer = null`：类型里没有 `null`，要改成 `media.AVPlayer | null`；
- 直接对可能为 `null` 的变量调用 `play()`：先写 `if (变量 !== null)` 或用 `?.`；
- 用了 `avPlayer?.play()` 却以为它一定会执行：为空时它直接跳过，日志区不会多出内容；
- 把 `null` 写成 `NULL`，或写 `->`：ArkTS 用 `null` 和 `.`，没有 C 的指针符号；
- 以为 `null` 就是“空字符串”或 `0`：它们是不同的值，类型也不同；
- 只写 `let player: media.AVPlayer | null` 却不给初值：按[变量未初始化](04-变量未初始化.md)的规则，要写 `= null`。

## 小练习

练习 1：预测输出。

```ts
let name: string | null = null
if (name !== null) {
  console.log(name)
} else {
  console.log('没有名字')
}
```

预期输出：`没有名字`。

练习 2：改正下面的调用。

```ts
import media from '@ohos.multimedia.media'
let player: media.AVPlayer | null = null
player.play()
```

按本文规则，要改成 `if (player !== null) { player.play() }` 或 `player?.play()`；此时 `player` 是 `null`，所以不会执行播放，也没有日志输出。

## 一句话

> ArkTS 的 `null` 和 C 的空指针概念相似，但没有指针运算；可能为空的对象要写成 `类型 | null`，使用前先判断是否为 `null`。

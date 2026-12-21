---
title: null 与空引用
date: 2026-12-16
tags:
  - ArkTS
categories:
  - 博客素材
---


```ts
let avPlayer: media.AVPlayer | null = null
avPlayer.play()
```

这里 `avPlayer` 的类型是：

```text
media.AVPlayer 或 null
```

现在它是 `null`，表示还没有引用任何对象，直接调用 `play()` 会报错，所以 `avPlayer` 下面会出现红色波浪线。

## 类似 C 的空指针

概念上类似：

```c
struct AVPlayer *avPlayer = NULL;
avPlayer->play();
```

但 ArkTS 没有 C 那种指针运算，也没有 `*`、`->` 或 `malloc/free`。`avPlayer` 保存的是对象引用。

## 处理方式

先判断是否为空：

```ts
if (avPlayer !== null) {
  avPlayer.play()
}
```

或者用可选链：

```ts
avPlayer?.play()
```

不过 `?.` 在空引用时什么也不做，实际使用前最好先创建对象。

## 创建 AVPlayer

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

## 一句话

> ArkTS 的 `null` 空引用和 C 的空指针概念相似，但 ArkTS 没有指针运算，使用时必须先判断是否为 `null`。

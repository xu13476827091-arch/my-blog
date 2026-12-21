---
title: for...of 与 for...in
date: 2026-12-21
tags:
  - ArkTS
categories:
  - 博客素材
---


> 学习记录：2026-12-21

## for...of：取元素

```ts
let arr: string[] = ['红烧肉', '辣子鸡', '酸菜鱼']

for (let item of arr) {
  console.log(item)
}
```

`item` 依次是数组里的每一个元素。

## 普通 for：自己控制下标

```ts
for (let i = 0; i < arr.length; i++) {
  console.log(arr[i])
}
```

## for...in：取下标

```ts
for (let i in arr) {
  console.log(i)
}
```

这里 `i` 是 `"0"`、`"1"`、`"2"` 这样的字符串下标，不是元素值。

## 需要下标和元素

```ts
for (let [index, item] of arr.entries()) {
  console.log(index, item)
}
```

## 和 C 对比

C 里通常写：

```c
for (int i = 0; i < n; i++) {
    printf("%d", arr[i]);
}
```

C 没有 `for...of`，更接近 C++ 的 range-for：

```cpp
for (int x : arr) {
    cout << x;
}
```

## 一句话

> `for...of` 取元素；`for...in` 取下标；普通 `for` 自己控制下标。

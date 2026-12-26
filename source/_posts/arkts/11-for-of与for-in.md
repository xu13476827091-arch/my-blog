---
title: for...of 与 for...in
date: 2026-12-21
tags:
  - ArkTS
categories:
  - 博客素材
---

> 学习记录：2026-12-21

## 导读

- **概念**：`for...of` 依次取数组元素，`for...in` 取的是下标（字符串形式）；普通 `for` 自己控制下标和循环次数。
- **关系**：遍历对象是[数组](09-数组.md)；循环的控制和退出可以参考[while 循环与日志](14-while循环与日志.md)。
- **意义**：按“要元素还是要下标”选对写法；`for...of` 不用自己维护下标，少写越界和自增错误；需要下标时再用普通 `for` 或 `entries()`。

## 先看 C 的写法

```c
int arr[3] = {10, 20, 30};
for (int i = 0; i < 3; i++) {
    printf("%d\n", arr[i]);
}
```

C 通常用下标循环，长度要自己传或写死。ArkTS 对应写法：

```ts
let arr: string[] = ['红烧肉', '辣子鸡', '酸菜鱼']

for (let item of arr) {
  console.log(item)
}
```

预期输出：

```text
红烧肉
辣子鸡
酸菜鱼
```

## for...of：取元素

`item` 依次是数组里的每一个元素，类型由数组推断为 `string`；循环里不用写下标，也不用自己判断 `i < arr.length`。

`for...of` 由数组自己决定循环次数，不用写下标、长度和自增，少了一类“终点写错或忘了 `i++`”的错误；`continue` 可以跳过当前元素继续下一个。

`break` 和 `continue` 的用法和 C 一样：`break` 结束整个循环，`continue` 跳过本次、进入下一次。比如遇到 `'辣子鸡'` 就 `break`：

```ts
for (let item of arr) {
  if (item === '辣子鸡') {
    break
  }
  console.log(item)
}
```

预期只输出 `红烧肉`。`for...of` 只给元素，不提供下标；需要下标时用普通 `for` 或 `arr.entries()`，不要把 `of` 和 `in` 记反。

## 普通 for：自己控制下标

```ts
for (let i = 0; i < arr.length; i++) {
  console.log(arr[i])
}
```

预期输出和 `for...of` 一样。区别是必须自己维护 `i`、`arr.length` 和 `i++`；条件写成 `i <= arr.length` 会多访问一次越界下标，得到 `undefined`。

要修改数组元素时，用普通 `for` 加下标，例如 `arr[i] = '新值'`；`for...of` 里给 `item` 重新赋值不会改原数组。

## for...in：取下标

```ts
for (let i in arr) {
  console.log(i)
}
```

预期输出：

```text
0
1
2
```

这里 `i` 是 `"0"`、`"1"`、`"2"` 这样的字符串下标，不是元素值。因为它是字符串，`i + 1` 会得到 `"01"`、`"11"`、`"21"`，不是数字 1、2、3。

`length` 是属性，读长度写 `arr.length`，不要加括号写成 `arr.length()`。

## 需要下标和元素

```ts
for (let [index, item] of arr.entries()) {
  console.log(index, item)
}
```

预期输出：

```text
0 红烧肉
1 辣子鸡
2 酸菜鱼
```

`arr.entries()` 每次给出“下标和元素”，`let [index, item]` 把它们分别取出来；这里的 `index` 是数字下标。

`entries()` 里的 `index` 是数字，能直接参与计算；`for...in` 的 `i` 是字符串，做算术前要特别小心。

只要元素就用 `for...of`；需要下标但不想手写普通 `for` 就用 `entries()`；`for...in` 虽然能取到下标，但下标是字符串。`for...in` 在数组上表现为 `0`、`1`、`2` 这样的键，遍历对象属性的用法以后再展开。

## 和 C 对比

C 只有普通 `for`；C 没有 `for...of`，更接近 C++ 的 range-for：

```cpp
for (int x : arr) {
    cout << x;
}
```

ArkTS 的 `for...of` 是 `for (let item of arr)`，`for...in` 是 `for (let i in arr)`；数组长度直接读 `arr.length`，不用像 C 那样另外传一个 `n`。

C 的普通 `for` 可以直接迁移：把 `int i` 改成 `let i`，条件里用 `arr.length` 代替固定的 `n`。`for...of` 省掉了下标和越界判断，适合只要元素的场景。

普通 `for` 里如果忘了写 `i++` 或条件永远成立，就会一直循环；日志刷屏的排查见[while 循环与日志](14-while循环与日志.md)。

## 新人常见错误

- 想取元素却用了 `for...in`：拿到的是 `0`、`1`、`2` 这样的下标，不是数组元素；
- 把 `for...in` 的下标当数字用：它是字符串，做加法会变成字符串拼接；
- 明明需要下标却用了 `for...of`：改用普通 `for` 或 `arr.entries()`；
- 普通 `for` 的边界写成 `i <= arr.length`：会越界读一次，得到 `undefined`；
- 把 C 的 `int i` 抄进 ArkTS：声明变量要用 `let`。

## 小练习

练习 1：预测输出。

```ts
let nums = [1, 2, 3]
let total = 0
for (let n of nums) {
  total += n
}
console.log(total)
```

预期输出：`6`。

练习 2：下面代码输出的是元素还是下标？输出什么？

```ts
let arr = ['a', 'b']
for (let i in arr) {
  console.log(i)
}
```

输出的是下标，预期为 `0`、`1`；如果改成 `for (let i of arr)`，输出才是元素 `a`、`b`。

## 一句话

> `for...of` 取元素，`for...in` 取下标（字符串），普通 `for` 自己控制下标；按需要选写法。

---
title: while 循环与日志
date: 2026-12-21
tags:
  - ArkTS
  - 循环
categories:
  - 博客素材
---

> 学习记录：2026-12-21

## 导读

- **概念**：`while` 在条件为 `true` 时重复执行循环体；`while (true)` 是故意一直循环，必须靠能到达的 `break` 退出。
- **关系**：和[for...of 与 for...in](11-for-of与for-in.md)同属循环；循环里遍历的是[数组](09-数组.md)；出现无限日志时结合[DevEco 调试与 console.log](DevEco调试与console.log.md) 排查。
- **意义**：理解循环出口、自增和越界判断，能避免无限循环和日志刷屏，也能把日志定位清楚。

## 先看 C 的写法

```c
int arr[3] = {10, 20, 30};
int index = 0;

while (1) {
    if (index >= 3) {
        break;
    }
    printf("%d\n", arr[index]);
    index++;
}
```

C 的 `while (1)` 等价于“条件永远成立”，靠 `break` 退出；`index` 要自己自增，否则会一直循环。输出：

```text
10
20
30
```

ArkTS 写法：

```ts
let arr: string[] = ['红烧肉', '辣子鸡', '酸菜鱼']
let index = 0

while (true) {
  if (index >= arr.length) {
    break
  }

  console.log(arr[index])
  index++
}
```

这里 `while (true)` 和 C 的 `while (1)` 思路相同；`arr.length` 是数组长度。输出：

```text
红烧肉
辣子鸡
酸菜鱼
```

这段代码放在按钮回调里时，点击一次按钮就会完整跑完一轮循环；如果出口写错，日志会在短时间内连续刷很多行。C 的 `while (1)` 和这里的 `while (true)` 都要靠 `break` 停，逻辑一样。

## 逐点解释

- `while (true)` 本身不是错误，问题是循环体里必须有一条能走到的 `break`；如果 `if (index >= arr.length)` 永远不成立，就停不下来；
- `index++` 不能漏，否则 `index` 始终是 0，会一直打印第一个元素；
- 必须先判断越界，再访问 `arr[index]`；否则最后会多打印一次 `undefined`；
- `while (true)` 换成 `while (index < arr.length)` 更直观；再简单一点可以直接用 `for (let item of arr)`。

如果顺序写反，就会多输出一个 `undefined`：

```ts
while (true) {
  console.log(arr[index])
  if (index >= arr.length) {
    break
  }
  index++
}
```

`index` 走到 3 时会先读 `arr[3]`，得到 `undefined`，然后才判断越界并退出。

## 更稳妥的写法

```ts
let index = 0
while (index < arr.length) {
  console.log(arr[index])
  index++
}
```

```ts
for (let item of arr) {
  console.log(item)
}
```

预期输出都是 `红烧肉`、`辣子鸡`、`酸菜鱼` 三行。`for...of` 不用自己维护下标、长度和自增（写法见[for...of 与 for...in](11-for-of与for-in.md)）。

`while` 和 `for` 可以互相改写：把初始化、条件、自增写在一起就是普通 `for`，把自增放在循环体里就是 `while`；如果只想逐个取元素，用 `for...of`。

## 日志一直刷的排查

如果日志停不下来，按这个顺序处理（Previewer/DevEco 的按钮名称和日志面板名称以当前 SDK、当前 DevEco 为准）：

1. 先点红色 Stop，停止当前运行；
2. 重新启动 Previewer；
3. 清空日志面板后再点一次按钮；
4. 检查 `break` 和 `index++` 是否真的在运行；
5. 确认不是预览器还在跑旧代码。

另外，Previewer 里的 `console.log` 通常显示在 PreviewerLog 或日志区，模拟器或真机通常在 Log 或 HiLog；先确认看的是哪个面板，具体以当前 DevEco/SDK 为准。

如果每次改完代码日志还是照旧刷，要确认点过 Stop、Previewer 已重新构建，并且日志面板已经清空；预览器还在跑旧代码时，看起来就像修改没有生效。刷新按钮位置和面板名称以当前 SDK/DevEco 为准。

## 和 C 的关键区别

| 事项 | C | ArkTS |
| --- | --- | --- |
| 永远循环 | `while (1)` 常见 | `while (true)`，条件用布尔值 |
| 循环条件 | 整数 0 或非 0 | `true`/`false` 或比较表达式 |
| 输出 | `printf` | `console.log`，输出到日志区 |
| 数组长度 | 需要另外传 `n` | 直接读 `arr.length` |
| 死循环排查 | 看循环条件与自增 | 同样，还要结合当前 Previewer 运行的代码 |

## 新人常见错误

- 用 C 习惯写 `while (1)`：本课程用 `while (true)` 更清楚，条件保持布尔类型；
- 只写 `while (true)` 忘了 `break`，或者 `break` 条件永远不成立：日志会一直刷；
- 忘了 `index++`：会反复打印同一个元素；
- 先访问 `arr[index]` 再判断越界：会多输出一次 `undefined`；
- 改了代码却没刷新 Previewer：看到的可能是旧日志，先在 DevEco 里重新构建或刷新；
- 把日志面板看错：Previewer 和设备使用不同日志入口，具体以当前 DevEco/SDK 为准。

## 小练习

练习 1：预测输出。

```ts
let nums = [2, 4, 6]
let i = 0
while (i < nums.length) {
  console.log(nums[i])
  i++
}
```

预期输出：`2`、`4`、`6`。

练习 2：下面的循环停不下来，补一个出口，使输出为 `0`、`1`、`2`。

```ts
let i = 0
while (true) {
  console.log(i)
  i++
}
```

可改为：

```ts
let i = 0
while (true) {
  if (i >= 3) {
    break
  }
  console.log(i)
  i++
}
```

预期输出：`0`、`1`、`2`。注意判断要放在打印之前，否则会先多输出一个 `3` 再退出。

## 一句话

> `while (true)` 本身不是问题，关键是循环里必须有能到达的 `break` 和自增；日志不停时先停运行，再检查出口。

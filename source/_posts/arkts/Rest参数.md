---
title: Rest 参数
date: 2026-12-22
tags:
  - ArkTS
  - 函数
categories:
  - 博客素材
---

> 学习记录：2026-12-22

## 基本写法

```ts
function printNum(...nums: number[]): number {
  let total = 0
  for (let n of nums) {
    total += n
  }
  return total
}
```

`...nums: number[]` 可以拆开看：

- `...`：Rest 参数标记，把剩余实参收进数组；
- `nums`：参数名；
- `: number[]`：收进来后是 number 数组，不是单个 number。

## 规则

- Rest 参数必须是参数列表的最后一个；
- 一个函数只能有一个 Rest 参数。

## 0 个或多个实参

```ts
printNum()        // nums 为 []，返回 0
printNum(1, 2, 3) // nums 为 [1, 2, 3]，返回 6
```

`nums.length` 就是实际收到的参数个数。

## 和 C 的 `...` 对比

- C 的变参需要 `stdarg.h`，用 `va_list`、`va_start`、`va_arg`、`va_end` 取参数，通常还要单独传数量；
- ArkTS 的 Rest 参数直接提供强类型数组，可以直接 `nums.length`、遍历求和，不用手动取参数。

## Rest 与 Spread

| 名称 | 位置 | 作用 |
| --- | --- | --- |
| Rest 参数 | 定义函数时 | 把剩余实参收进数组 |
| Spread（展开） | 调用函数时 | 把数组展开成实参 |

```ts
let arr = [1, 2, 3]
printNum(...arr) // 相当于 printNum(1, 2, 3)
```

## 一句话

> Rest 参数在定义时收集剩余实参，`...nums: number[]` 收进来的是强类型数组；C 的 `...` 还要自己从 `va_list` 里取参数。

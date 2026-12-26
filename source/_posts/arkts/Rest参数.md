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

## 导读

- **概念**：`...nums: number[]` 是 Rest 参数：`...` 把调用时剩下的实参收进数组，`nums` 是参数名，`: number[]` 表示数组的元素类型是 number。
- **关系**：是[函数格式与 C 的区别](函数格式与C的区别.md)里参数写法的扩展；常和[箭头函数](箭头函数.md)一起出现在回调和函数值中；数组用法见[数组](09-数组.md)。
- **意义**：写参数个数不固定的函数时，不用手动传数量或使用 `va_list`，可以直接拿强类型数组遍历、求和。

## 先看 C 的写法

```c
#include <stdarg.h>
#include <stdio.h>

int sum(int count, ...) {
    va_list ap;
    va_start(ap, count);
    int total = 0;
    for (int i = 0; i < count; i++) {
        total += va_arg(ap, int);
    }
    va_end(ap);
    return total;
}

int main() {
    printf("%d\n", sum(3, 1, 2, 3));
    return 0;
}
```

输出：`6`。C 的变参函数需要 `<stdarg.h>`，用 `va_list`、`va_start`、`va_arg`、`va_end` 逐个取参数；一般还要单独传一个数量，参数个数和每个参数的类型都要自己保证。

## ArkTS 的写法

```ts
function printNum(...nums: number[]): number {
  let total = 0
  for (let n of nums) {
    total += n
  }
  return total
}

console.log(printNum())        // 0
console.log(printNum(1, 2, 3)) // 6
```

## 逐点解释

- `...`：Rest 参数标记，把剩余实参收进数组；
- `nums`：参数名；
- `: number[]`：收进来后是 number 数组，不是单个 number；
- Rest 参数必须是参数列表的最后一个，一个函数只能有一个；
- 可以收到 0 个或多个实参：`printNum()` 里 `nums` 是空数组 `[]`，返回 0；`printNum(1, 2, 3)` 里 `nums` 是 `[1, 2, 3]`，返回 6；
- `nums.length` 就是实际收到的参数个数，函数内部可以像普通数组一样用下标、`for...of` 访问。

这里的函数名 `printNum` 是课件里的名字，示例实际用它返回求和结果；自己写代码时名字要能说明用途。

可以把 `nums` 当普通数组使用：

```ts
function countArgs(...nums: number[]): number {
  return nums.length
}

console.log(countArgs())        // 0
console.log(countArgs(1, 2, 3)) // 3
```

`...nums: number` 少了数组符号就不对：Rest 参数收进来必须是数组，写成 `number` 会类型错误；要收集多个数必须写 `number[]`。Rest 前面也可以有普通参数，例如 `function tag(prefix: string, ...nums: number[])`，调用 `tag('成绩', 60, 70)` 时 `prefix` 是 `'成绩'`，`nums` 是 `[60, 70]`。

## 预期输出

```ts
let arr = [1, 2, 3]
console.log(printNum(...arr)) // 6
console.log(printNum(0))      // 0
```

日志区先输出 `6`，再输出 `0`。`printNum(...arr)` 中 `...arr` 是调用时的 Spread，把数组逐一展开成实参，等价于 `printNum(1, 2, 3)`。

## Rest 和 Spread

| 名称 | 位置 | 作用 |
| --- | --- | --- |
| Rest 参数 | 定义函数时 | 把剩余实参收进数组 |
| Spread（展开） | 调用函数时 | 把数组展开成实参 |

两者都写 `...`，但一个在函数定义处收集，一个在调用处展开：

```ts
function printNum(...nums: number[]): number { /* 省略 */ }
let arr = [1, 2, 3]
printNum(...arr)  // 正确：把 1、2、3 分别传入
// printNum(arr)  // 错：会把整个数组当成一个 number，类型不匹配
```

定义处的 Rest 和调用处的 Spread 写法相同、位置不同，作用正好相反：定义时把散开的实参收起来，调用时把数组拆开。C 没有这种“把数组展开成实参”的语法，C 里传数组还要配合长度或另行处理。

## 和 C 的关键区别

| C | ArkTS |
| --- | --- |
| 用 `...` 定义变参，要 `stdarg.h` | 用 `...nums: number[]` 定义 |
| 用 `va_list`、`va_start`、`va_arg`、`va_end` 取参数 | 直接得到数组，遍历或用下标访问 |
| 通常要另传数量 | 用 `nums.length` 就知道个数 |
| 额外实参没有逐个检查类型 | 每个实参都按 `number` 检查 |
| 取错类型不会在类型层面提醒 | 类型不匹配会在编译阶段提示 |

C 的 `va_arg(ap, int)` 每次只取一个参数，取多少个由单独的 `count` 决定；`count` 写错或类型传错时，编译器不会逐个检查这些实参。ArkTS 把所有剩余实参一次性收进 `number[]`，元素类型由类型检查保证，数量直接读 `nums.length`。

## 新人常见错误

- 把 `nums` 当成单个数字：它是数组，要用 `nums.length`、循环或下标；
- 把 Rest 参数写在参数列表中间，或写两个 Rest 参数：Rest 必须最后且只能有一个；
- 直接把数组传进去：`printNum(arr)` 不符合 `number` 参数要求，要用 `printNum(...arr)`；
- 以为 `printNum(1, 2, 3)` 会自己打印：函数这里是返回求和结果，要写 `console.log(printNum(1, 2, 3))`；
- 照 C 习惯另外传一个数量：在 ArkTS 里可以省掉，用 `nums.length` 即可。

## 小练习

练习 1：预测输出。

```ts
function total(...nums: number[]): number {
  let sum = 0
  for (let n of nums) {
    sum += n
  }
  return sum
}

console.log(total())
console.log(total(1, 2, 3, 4))
```

预期输出：`0`、`10`。

练习 2：下面的调用哪里不对，怎么改？

```ts
let arr = [1, 2, 3]
console.log(printNum(arr))
```

`arr` 是一个数组，而 Rest 参数要求传入的是多个 `number`；改成 `console.log(printNum(...arr))`，输出 `6`。

## 一句话

> Rest 参数在定义时收集剩余实参，`...nums: number[]` 收进来的是强类型数组；C 的 `...` 还要自己用 `va_list` 取参数。

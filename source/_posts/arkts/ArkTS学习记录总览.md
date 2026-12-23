---
title: ArkTS 学习记录总览（2026-12-23）
date: 2026-12-23 22:10:00
tags:
  - ArkTS
  - 学习记录
categories:
  - 博客正文
---

> 这篇把目前 ArkTS 的学习记录收拢一下。详细内容仍然放在本地知识库里，这里只做阶段性的总览。

## 数据类型

- 变量和类型：`let`、类型标注、类型推断；
- 字符串的三种写法：单引号、双引号、模板字符串；
- 枚举 `enum`；
- 变量未初始化；
- 联合类型；
- `null` 与空引用；
- 数组。

## 运算符和表达式

- 算术、赋值、关系、逻辑运算符；
- 表达式里的类型和结果。

## 控制流程

- `for...of` 与 `for...in`；
- `while` 循环和日志；
- `if` / `else if`、`switch` 的基本写法。

## 函数与组件

### 和 C 的格式区别

C：

```c
int add(int a, int b) {
    return a + b;
}
```

ArkTS：

```ts
function add(a: number, b: number): number {
  return a + b
}
```

ArkTS 的参数类型和返回类型写在参数名或参数列表后面，C 的返回类型写在函数名前面。

### 参数

- 默认参数：`b: number = 10`；
- 可选参数：`n?: number`；
- Rest 参数：`...nums: number[]`，把剩余实参收进数组；
- Rest 参数必须放在参数列表最后，一个函数只能有一个。

### 调用栈

函数调用可以按“入栈、出栈”理解：

```text
调用函数 → 创建栈帧并入栈
函数返回 → 栈帧出栈
```

多层调用就是嵌套调用；函数自己调用自己才是递归。

### 箭头函数

```ts
const add = (a: number, b: number): number => a + b
```

箭头函数是匿名函数表达式，常赋给 `const` 变量或作为回调；没有自己的 `this`，会沿用外层 `this`。

### 函数类型

```ts
type myFunType = (x: number) => number
```

这只是描述“函数长什么样”的类型别名，不是函数实现。

```ts
type myFunType = () => void

function printCfg(): void {
  // 打印内容
}

let fn: myFunType = printCfg
fn()
```

函数引用 `printCfg` 和函数调用 `printCfg()` 不一样：

```text
printCfg    // 函数本身
printCfg()  // 立即调用，得到返回值
```

### 组件里的 this

组件方法里通过 `this` 访问组件成员；按钮回调使用箭头函数时，可以继续沿用外层 `this`。

## 错误、API 与模块

- 代码结构和括号错误；
- `AlertDialog` 与 API 版本；
- `import` 与 `include` 的区别。

## 调试

- `console.log` 是调试输出，不会显示在按钮或页面上；
- Previewer 的日志看 HiLog/日志区；
- HiLog 过滤词会隐藏不匹配的日志；
- 改完代码没有新结果时，先保存并刷新 Previewer，再清空日志；
- `return` 只返回值，不会自动打印；需要用 `console.log` 或变量接收。

## 代码记录

目前保存了三个页面的完整代码：

- `Index.ets`：数字类型、进制、字符串；
- `signPage.ets`：运算符、分支、循环和 `try`/`catch`；
- `FunctionPage.ets`：函数调用、箭头函数、函数类型、Rest 参数和按钮回调。

## 一句话总结

> 目前已经覆盖了 ArkTS 基础数据类型、控制流程和函数的主要内容；函数部分重点理解了函数格式、参数、调用栈、箭头函数、函数类型，以及“函数引用”和“函数调用”的区别。

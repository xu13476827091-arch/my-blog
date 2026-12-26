---
title: 函数格式与 C 的区别
date: 2026-12-22
tags:
  - ArkTS
  - 函数
categories:
  - 博客素材
---

> 学习记录：2026-12-22

## 导读

- **概念**：ArkTS 用 `function` 或箭头函数定义函数；参数和返回值的类型写在名称、括号后面，用 `:` 标注。
- **关系**：是[箭头函数](箭头函数.md)、[Rest 参数](Rest参数.md)、[函数类型](函数类型.md)的格式基础，也是[类与对象](类与对象.md)中方法写法的参照。
- **意义**：把 C 的函数声明习惯迁移到 ArkTS 时，先改对类型位置和关键字，减少语法和类型错误。

## 先看 C 的写法

```c
#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

void printValue(int n) {
    printf("%d\n", n);
}

int main() {
    printf("%d\n", add(1, 2));
    printValue(5);
    return 0;
}
```

输出：

```text
3
5
```

ArkTS 写法：

```ts
function add(a: number, b: number): number {
  return a + b
}

function printValue(n: number): void {
  console.log(n)
}

console.log(add(1, 2))
printValue(5)
```

预期输出：`3`、`5`。

## 逐行解释

- C 的返回类型写在函数名前面，如 `int add`；ArkTS 写在参数括号后面，如 `function add(...): number`；
- C 的参数类型在参数名前面，如 `int a`；ArkTS 在参数名后面，如 `a: number`；
- C 不写 `function` 关键字；ArkTS 声明函数要写 `function`（箭头函数例外，见下文）；
- 没有返回值时，C 写 `void printValue`；ArkTS 写 `function printValue(...): void`；
- 分号在 ArkTS 里通常可以省略；省略不代表语句可以合并，只是语法允许不写；
- 函数名和调用方式 `add(1, 2)` 两边一样。

C 通常把函数声明写在头文件、定义写在 `.c` 文件，再通过 `#include` 使用；ArkTS 把函数直接写在 `.ets` 里，其他文件要用时用 `export`/`import`，不需要再写一份函数原型。跨文件写法见[import 与 include](07-import与include.md)。

ArkTS 会检查实参和形参的类型：给只接收 number 的 `add` 传字符串 `'2'` 会类型不匹配；C 里字符常量 `'2'` 是整数，可以直接参与算术，这个差别要注意。返回值也要和声明的返回类型一致，`void` 函数不要拿来当 number 用。

函数只定义还不会执行，要用函数名加括号调用，例如 `add(1, 2)`；只写 `add` 是引用函数本身，更多规则见[函数类型](函数类型.md)。

## 箭头函数和回调

箭头函数也是函数，常赋给变量：

```ts
const add2 = (a: number, b: number): number => {
  return a + b
}

console.log(add2(1, 2)) // 3
```

它常写进事件回调：

```ts
Button('点击').onClick(() => {
  console.log('clicked')
})
```

点击按钮后，日志区输出 `clicked`。箭头函数的变量名、`this`、匿名等细节见[箭头函数](箭头函数.md)。

## 组件里的方法

ArkTS 组件 `struct` 里的方法按方法写法，不写 `function`：

```ts
@Entry
@Component
struct SignPage {
  sayHello() {
    console.log('hello')
  }

  build() {
    Button('点击').onClick(() => {
      this.sayHello()
    })
  }
}
```

点击按钮后，日志区输出 `hello`。组件里的 `this` 见[组件里的 this 与快捷代码](13-组件里的this与快捷代码.md)。组件方法写法和组件 API 以当前 SDK/DevEco 为准。

C 程序从 `main()` 开始执行；ArkTS 页面通常从 `@Entry` 组件的 `build()` 开始构建界面，普通函数要自己调用，事件回调在点击时才执行。不要把页面逻辑都塞进一个函数里，按功能拆分更清楚。

## 和 C 的关键区别

| C | ArkTS |
| --- | --- |
| 返回类型写在函数名前面 | 返回类型写在参数括号后面 |
| 参数类型写在参数名前面 | 参数类型写在参数名后面，用 `:` |
| 没有 `function` 关键字 | 声明函数使用 `function` 或箭头函数 |
| `void` 写在前面 | `: void` 写在后面 |
| 通常必须写分号 | 分号通常可以省略 |
| 函数指针传递函数 | 函数可以作为值（见 18） |

## 新人常见错误

- 照 C 写 `int add(int a, int b)`：ArkTS 应写 `function add(a: number, b: number): number`；
- 写 `function add(number a)`：参数类型要写在冒号后面；
- 返回类型写在函数名前：应该放在参数括号后面；
- 无返回值还写 `void function ...`：应写 `: void`；
- 把 `this->sayHello()` 照搬进组件：ArkTS 用 `this.sayHello()`；
- 以为不写分号会导致语法错误：分号通常可省略，但语句结构仍要正确。

## 小练习

练习 1：把下面的 C 函数改写成 ArkTS，并写预期输出。

```c
int square(int x) {
    return x * x;
}
```

改写：

```ts
function square(x: number): number {
  return x * x
}

console.log(square(3))
```

预期输出：`9`。

练习 2：预测输出。

```ts
function printValue(n: number): void {
  console.log(n + 1)
}
printValue(4)
```

预期输出：`5`。

## 一句话

> C 的类型写左边；ArkTS 的类型写冒号后面，返回类型写在参数括号后面；声明函数用 `function` 或箭头函数，组件里的方法不写 `function`。

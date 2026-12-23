---
title: ArkTS 第二周学习总结：函数、参数与函数类型
date: 2026-12-23 22:30:00
tags:
  - ArkTS
  - 函数
categories:
  - 博客正文
---

# ArkTS 第二周学习总结：函数、参数与函数类型

> 接着上一篇《ArkTS 第一周学习总结：从变量、数组到 DevEco 调试》
> 记录时间：2026-12-23
> 项目：`arktsdemo1`

第一周主要在熟悉变量、字符串、数组、枚举、联合类型和 DevEco 的调试方式。这一周开始把重点放到函数上：函数怎么写、参数怎么传、调用时会发生什么，以及函数作为值传给另一个函数时怎么理解。

和上一周一样，我没有做复杂页面，而是在 `FunctionPage` 里放几个按钮，点击后执行不同的函数，再用 `console.log` 看结果。这样能把语法、调用过程和日志对应起来。

## 一、函数的基本格式

C 的函数返回类型写在函数名前面：

```c
int add(int a, int b) {
    return a + b;
}
```

ArkTS 的返回类型写在参数列表后面：

```ts
function add(a: number, b: number): number {
  return a + b
}
```

两者最容易混淆的地方是参数和类型的位置：

```text
C：     返回类型 函数名(参数类型 参数名)
ArkTS：function 函数名(参数名: 类型): 返回类型
```

没有返回值时，ArkTS 写 `: void`：

```ts
function printValue(n: number): void {
  console.log(n)
}
```

这一周我还记住了一个小点：ArkTS 的 `function` 声明和 C 的函数看起来很像，但不能直接把 C 的写法搬过来。尤其是返回类型位置、`function` 关键字和后面的冒号类型。

## 二、函数调用其实是入栈

函数只有被调用时才会执行：

```ts
function printMyName() {
  console.log('xu', 'my name is xu')
  printYourName()
}

function printYourName() {
  console.log('your is yang')
}
```

点击按钮后：

```text
按钮回调
  → printMyName()
      → printYourName()
```

按调用栈理解，就是每调用一层就入栈一层：

```text
调用 printMyName()      入栈
调用 printYourName()    再入栈
printYourName() 返回    出栈
printMyName() 返回      出栈
```

之前写代码时漏掉了 `printYourName` 后面的括号：

```ts
printYourName
```

这行只是引用函数，不会执行；写成：

```ts
printYourName()
```

才会真正调用。

这和 C 里传函数指针时也不能随便加括号是同一个道理：**函数名本身是函数引用，加括号才是调用。**

## 三、默认参数和可选参数

默认参数是在参数后面直接给值：

```ts
function getArea(a: number, b: number = 10): number {
  return a * b
}

console.log(getArea(10))    // 100
console.log(getArea(10, 20)) // 200
```

第二个参数不传时，会使用默认值 `10`。

可选参数用 `?` 表示：

```ts
function calcSum(n?: number): number {
  if (n == undefined) {
    return -1
  }

  let sum = 0
  for (let i = 0; i <= n; i++) {
    sum += i
  }
  return sum
}
```

调用前要处理 `undefined`，否则直接拿它参与计算会出问题。这里我用 `return -1` 表示没有传参数，先保证函数有明确的返回结果。

## 四、Rest 参数

Rest 参数用来接收数量不固定的实参：

```ts
function printNum(...nums: number[]): number {
  let res = 0
  for (let n of nums) {
    res += n
  }
  return res
}

printNum()        // nums 为 []，返回 0
printNum(1, 2, 3) // nums 为 [1, 2, 3]，返回 6
```

`...nums: number[]` 的读法是：

```text
...       收集剩余实参
nums      参数名
number[]  收进来以后是 number 数组
```

Rest 参数必须是参数列表的最后一个，一个函数也只能有一个。

和 C 的 `...` 相比：

- C 需要用 `stdarg.h` 里的 `va_list`、`va_start`、`va_arg`、`va_end` 手动取参数；
- 通常还要额外传入参数数量；
- ArkTS 直接给出强类型数组，可以用 `nums.length` 和 `for...of`。

这里还区分了 Rest 参数和 Spread 展开：

```ts
// 定义函数时：收集
function printNum(...nums: number[]) {}

// 调用函数时：展开
let arr = [1, 2, 3]
printNum(...arr)
```

两者都写 `...`，但位置和作用不同。

## 五、箭头函数和回调

箭头函数可以写成一行：

```ts
const add = (a: number, b: number): number => a + b
```

也可以写多行：

```ts
const sub = (a: number, b: number): number => {
  let result = a - b
  return result
}
```

`add` 是保存函数值的变量名；箭头函数本身是匿名函数表达式。

按钮回调是箭头函数最常见的使用场景：

```ts
Button('函数测试').onClick(() => {
  fn1()
  let ret = fn2(10)
  console.log('xu', ret)
})
```

这里的 `() => { ... }` 是传给 `onClick` 的函数，不是立即执行的结果。

组件里还要注意 `this`：

```ts
@Entry
@Component
struct FunctionPage {
  @State message: string = ''

  build() {
    Column() {
      Button('测试').onClick(() => {
        this.message = '按钮被点击'
      })
    }
  }
}
```

箭头函数没有自己的 `this`，会沿用外层组件的 `this`，所以回调里可以继续访问 `this.message`。如果组件里没有定义 `message`，直接写 `this.message` 会报属性不存在。

## 六、函数类型

老师课件里有一段代码：

```ts
type trigFunc = (x: number) => number

function do_action(f: trigFunc) {
  f(3.141592653589)
}

do_action(Math.sin)
```

一开始容易把 `type trigFunc = ...` 当成函数本体。其实它只是**函数类型别名**：

```text
type 类型名 = (参数名: 类型) => 返回类型
```

这里的 `=>` 是类型写法，不是箭头函数本身。

`do_action(Math.sin)` 传入的是 `Math.sin` 这个函数本身；不能写：

```ts
do_action(Math.sin(3.14))
```

因为 `Math.sin(3.14)` 会先执行，得到 `number`，再传进去就不符合 `trigFunc` 的要求。

这相当于 C 中的函数指针：

```c
typedef double (*trigFunc)(double);

void do_action(trigFunc f) {
    f(3.141592653589);
}

do_action(sin);
```

不同的是，ArkTS 的函数值还可以是箭头函数，并捕获外部变量：

```ts
let base = 10
const addBase = (n: number): number => n + base
```

函数类型本身是编译期类型，不是运行时创建的对象。

## 七、函数赋值时最容易踩的坑

我写了一版：

```ts
type myFunType = () => void

function printCfg() {
  // 打印乘法表
}

Button('函数类型').onClick(() => {
  let fn: myFunType = printCfg()
  fn()
})
```

结果点按钮后乘法表打印出来了，但 `fn` 的类型不对。

原因是：

```ts
printCfg()
```

是**调用**函数，它没有 `return`，返回 `void`。把一个 `void` 赋给函数类型的 `fn`，类型不匹配。

正确写法是传函数引用：

```ts
let fn: myFunType = printCfg
fn()
```

如果确实想让 `printCfg()` 返回函数，就要在函数里返回一个函数：

```ts
function printCfg(): myFunType {
  return () => {
    // 打印乘法表
  }
}

let fn: myFunType = printCfg()
fn()
```

这个坑让我把三件事分清了：

```text
printCfg    函数引用
printCfg()  函数调用
printCfg()  的返回值：由 printCfg 里的 return 决定
```

## 八、控制流程和 while 的坑

这一周也补了 `while` 循环。用 `while (true)` 时必须有可达的出口：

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

这里要注意：

- `break` 的条件必须能到达；
- `index++` 不能漏；
- 先判断越界，再访问 `arr[index]`；
- 否则循环会一直执行，日志会一直刷。

更稳妥的写法是：

```ts
let index = 0
while (index < arr.length) {
  console.log(arr[index])
  index++
}
```

## 九、调试时踩过的坑

### 1. 只看 UI 找不到 `console.log`

`console.log` 只输出到日志区，不会显示在按钮旁边，也不会显示在手机页面上。要在 UI 显示，需要使用 `@State` 和 `Text`。

### 2. 日志被过滤词挡住

HiLog 过滤框里填 `xu` 时，不含 `xu` 的日志会被隐藏。例如：

```ts
console.log('xu', 'my name is xu')  // 显示
console.log('xu', 200)              // 显示
console.log('your is yang')         // 被过滤
```

排查时先清空过滤条件，再判断代码。

### 3. `return` 不会自动显示

```ts
function fn2(n: number): number {
  return 0
}

fn2(10)
```

这样不会看到返回值，因为 `return` 只是把值返回给调用者。要看结果需要：

```ts
console.log(fn2(10))
```

或者：

```ts
let ret = fn2(10)
console.log(ret)
```

### 4. Previewer 可能还在跑旧代码

改完代码后如果结果没有变化，先保存并刷新 Previewer，再清空日志重新点击按钮。之前 `getArea` 的 200 和函数调用的结果看不到，最后确认都是运行状态或日志过滤的问题。

## 十、代码记录

这一周的完整页面代码已经放在 `ArkTS\代码记录`：

- `Index.ets`：数字类型、进制、字符串；
- `signPage.ets`：运算符、分支、循环、异常处理；
- `FunctionPage.ets`：函数调用、箭头函数、函数类型、Rest 参数、默认参数、可选参数和按钮回调。

博客里的代码是节选，完整版本以代码记录为准。

## 十一、这一周的总结

这一周主要学了：

- 函数的基本格式；
- 函数调用和调用栈；
- 默认参数、可选参数、Rest 参数；
- 箭头函数和回调；
- 函数类型、函数引用和函数调用的区别；
- 组件里的 `this`；
- `while` 循环的退出条件；
- `console.log`、HiLog 过滤和 Previewer 的调试问题。

目前最大的体会是：ArkTS 的函数不只“语法和 C 不一样”，它还涉及函数值、回调、类型别名和 `this`。但把 C 的函数指针概念拿过来对照，能帮助理解“函数名不加括号是引用，加括号才是调用”。

下一周继续把函数类型和回调写进实际的按钮、组件事件里，再补上组件状态变化和异步相关内容。

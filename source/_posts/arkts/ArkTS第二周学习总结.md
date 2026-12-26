---
title: ArkTS 第二周学习总结：函数、类与多态
date: 2026-12-24 19:40:00
tags:
  - ArkTS
  - 函数
  - 面向对象
categories:
  - 博客正文
---

# ArkTS 第二周学习总结：函数、类与多态

> 接着上一篇《ArkTS 第一周学习总结：从变量、数组到 DevEco 调试》
> 记录时间：2026-12-24
> 项目：`arktsdemo1`

第一周主要在熟悉变量、字符串、数组、枚举、联合类型和 DevEco 的调试方式。这一周前半段把重点放到函数上：函数怎么写、参数怎么传、调用时会发生什么，以及函数作为值传给另一个函数时怎么理解；后半段开始学类和对象，并继续学到继承、方法重写、方法重载和多态。

和上一周一样，我没有做复杂页面，而是在 `FunctionPage` 和 `ObjectDemoPage` 里放几个按钮，点击后执行不同的代码，再用 `console.log` 看结果。这样能把语法、调用过程和日志对应起来。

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

## 九、类和对象

学完函数后，开始把一组相关的数据和操作放进一个类里。

```ts
export class Employee {
  name: string
  sex: string
  sal: number
  comm: number

  constructor(name: string, sex: string, sal: number, comm: number) {
    this.name = name
    this.sex = sex
    this.sal = sal
    this.comm = comm
  }

  show(): void {
    console.log('xu', this.name, this.sex, this.sal, this.comm)
  }

  getIncome(): number {
    return this.sal + this.comm
  }
}
```

`class` 是模板，`new Employee(...)` 才会创建对象：

```ts
let emp = new Employee('阳', '男', 8000, 0)

emp.show()
console.log('xu', '收入', emp.getIncome())
```

我这一周理解到的几个点：

- 字段描述对象的状态，方法描述对象的行为；
- 构造方法 `constructor` 用来初始化字段；
- `this` 指当前这个对象；
- `export` 让其他文件可以使用这个类，`import` 负责引入；
- `getIncome()` 只有写了 `return` 才有返回值；
- `public` 是默认的访问修饰符；`private` 只能在类内部访问，`protected` 留给继承使用。

我还写了 `setSal` 和 `getsal`，练习通过方法访问字段。`getsal()` 只是返回工资，不会自动打印；要写：

```ts
console.log('xu', emp.getsal())
```

## 十、继承、重写与多态

接着让不同的员工类型继承同一个父类：

```ts
export class Programmer extends Employee {
  override getIncome(): number {
    return this.sal + this.comm + 1500
  }
}

export class Manager extends Employee {
  override getIncome(): number {
    return this.sal + this.comm + 5000
  }
}

export class Tester extends Employee {
  override getIncome(): number {
    return this.sal + this.comm + 800
  }
}

export class Fronter extends Employee {
}
```

`extends` 表示继承。`Programmer`、`Manager`、`Tester` 重写了 `getIncome`，`Fronter` 没有重写，直接使用父类的版本。

### 1. super 的作用

子类写构造方法时，用 `super(...)` 调用父类构造方法：

```ts
constructor(name: string, sex: string, sal: number, comm: number) {
  super(name, sex, sal, comm)
}
```

重写方法时，也可以用：

```ts
override getIncome(): number {
  return super.getIncome() + 1500
}
```

这里的 `super.getIncome()` 是调用父类的实现，不是创建另一个父类对象。

### 2. 构造顺序

创建子类对象时：

```text
先执行父类部分
再执行子类部分
```

整个过程中只有一个子类对象。`super` 必须在 `this` 之前调用。

### 3. 多态

```ts
let e: Employee = new Programmer('xu', '男', 9000, 100)
console.log('xu', '收入', e.getIncome())
```

变量类型是 `Employee`，实际对象是 `Programmer`，调用 `getIncome()` 时会执行 `Programmer` 的重写版本。

这和 C++ 的虚函数思路接近：父类类型的引用可以指向子类对象，具体执行哪个方法看实际对象。C++ 用 `virtual` 和 `override`，ArkTS 用 `extends`、`override` 和 `super`。

## 十一、方法重载和多态的区别

这一部分容易把“重载”和“重写/多态”混在一起。

我一开始在 `Cooker` 里写了三个重载签名：

```ts
export class Cooker {
  cook(food: Fish): void;
  cook(food: Vegetable): void;
  cook(food: Pig): void;

  cook(food: Pig | Fish | Vegetable): void {
  }
}
```

然后调用：

```ts
let cook = new Cooker()
cook.cook(new Fish())
cook.cook(new Pig())
cook.cook(new Vegetable())
```

这里的 `cook(food: Fish)`、`cook(food: Pig)` 是**方法重载**，不是重写。当前 ArkTS 对自定义对象类型的重载支持有限，实际只匹配到第一个签名，所以 `Pig` 和 `Vegetable` 会报错；而且实现方法体是空的，即使调用成功也不会输出内容。

真正要演示多态，应该让 `cook` 接收父类：

```ts
export class Food {
  beCook(): void {
  }
}

export class Fish extends Food {
  override beCook(): void {
    console.log('Fish')
  }
}

export class Pig extends Food {
  override beCook(): void {
    console.log('Pig')
  }
}

export class Vegetable extends Food {
  override beCook(): void {
    console.log('素菜')
  }
}

export class Cooker {
  cook(food: Food): void {
    food.beCook()
  }
}
```

调用时：

```ts
cook.cook(new Fish())
cook.cook(new Pig())
cook.cook(new Vegetable())
```

这时 `cook` 的参数是父类 `Food`，执行 `food.beCook()` 时根据实际对象调用对应的重写方法，这才是运行时多态。

```text
重载 overload：同一个类里，同名不同参数，编译期选择
重写 override：子类重新定义父类方法，运行时按实际对象选择
```

## 十二、调试时踩过的坑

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

## 十三、代码记录

这一周的完整页面代码已经放在 `ArkTS\代码记录`：

- `Index.ets`：数字类型、进制、字符串；
- `signPage.ets`：运算符、分支、循环、异常处理；
- `FunctionPage.ets`：函数调用、箭头函数、函数类型、Rest 参数、默认参数、可选参数和按钮回调。
- `Employee.ets`：类和子类，包括 `Employee`、`Programmer`、`Manager`、`Tester`、`Fronter`；
- `ObjectDemoPage.ets`：创建父类和子类对象的页面示例。

博客里的代码是节选，完整版本以代码记录为准。

## 十四、这一周的总结

这一周主要学了：

- 函数的基本格式、调用栈和参数；
- 默认参数、可选参数、Rest 参数；
- 箭头函数和回调；
- 函数类型、函数引用和函数调用的区别；
- 类、对象、字段、方法、构造方法和 `this`；
- `public` / `private` / `protected` 和 `export` / `import`；
- 继承、`super`、方法重写和多态；
- 方法重载和方法重写的区别；
- `while` 循环的退出条件；
- `console.log`、HiLog 过滤和 Previewer 的调试问题。

目前最大的体会是：ArkTS 的函数不只“语法和 C 不一样”，它还涉及函数值、回调、类型别名和 `this`；类这一部分又继续接到继承、重写和多态。把 C 的函数指针、C++ 的虚函数拿来对照，能帮助理解函数引用和方法重写，但 ArkTS 的对象类型重载仍有自己的限制，需要以编译器结果为准。

接下来继续学抽象类、接口、组件状态和异步相关内容，并把这些内容放到实际的按钮和页面事件里。

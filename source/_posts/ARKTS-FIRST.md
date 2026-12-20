---
title: ArkTS 第一周学习总结
date: 2026-12-20
tags:
  - ArkTS
  - DevEco
categories:
  - 学习记录
---

# ArkTS 第一周学习总结：从变量、数组到 DevEco 调试

> 记录时间：2026-12-17
> 环境：DevEco Studio + HarmonyOS SDK + Previewer
> 项目：`arktsdemo1`

这一周刚开始学鸿蒙的 ArkTS，目标不是马上做完整项目，而是先把 ArkTS 的基础语法、DevEco 的运行方式和调试方式跑通。

我在项目里用 Button 触发不同类型的代码，再通过 `console.log` 看结果。这样虽然简单，但能把“变量是什么类型、代码有没有执行、输出在哪里看”这些问题串起来。

## 一、变量和类型

先学的是变量声明和基本类型：

```ts
let n1: number = 10
let n2: number = 43.5
let n3 = n1 + n2
```

`n3` 没有写类型，编译器会根据 `n1 + n2` 自动推断。

布尔值：

```ts
let bFlag: boolean = true
let bFlag2: boolean = false
let bFlag3: boolean = false
```

数字也支持不同进制：

```ts
let b1: number = 0o17   // 八进制 15
let b2: number = 0x17   // 十六进制 23
let b3: number = 0b1111 // 二进制 15
```

这周遇到的第一个报错是变量没有初始化：

```ts
let bFlag3: boolean
```

ArkTS 会报：

```text
Type 'undefined' is not assignable to type 'boolean'
```

改成：

```ts
let bFlag3: boolean = false
```

就可以了。ArkTS 对类型的检查比普通 JavaScript 严格一些。

**和 C 对比：** C 里可以只声明变量而不初始化，但使用未初始化变量属于未定义行为，编译器不一定报错；ArkTS 对变量初始化的检查更严格。

## 二、字符串的三种写法

ArkTS 的字符串有三种写法：

```ts
let s1: string = 'hello'
let s2: string = "hello"
let s3: string = `hello`
```

单引号和双引号基本没有区别；反引号是模板字符串，可以插值：

```ts
let name = '小明'
let msg = `你好，${name}`
```

也可以直接换行：

```ts
let text = `第一行
第二行`
```

**和 C 对比：** C 里字符串通常是 `char` 数组或 `char*`，以 `\0` 结尾；ArkTS 的 `string` 是独立类型，不需要手动分配内存，不需要处理结束符。C 里拼接字符串一般用 `strcat` 或数组操作，ArkTS 用模板字符串或 `+` 就行。

## 三、数组

数组是这周花时间比较多的内容。

```ts
let arr: string[] = ['1', '2', '12', '22']
let arr2: number[] = new Array(10)
```

`string[]` 和 `Array<string>` 是同一个类型。

数组下标从 0 开始：

```ts
let arr = [10, 20, 30]
console.log(arr[3]) // undefined
```

读取越界不会破坏内存，只会得到 `undefined`。

`new Array(10)` 表示长度是 10，但每个位置一开始没有有效值：

```ts
let arr2: number[] = new Array(10)
console.log(arr2.length) // 10
```

如果执行：

```ts
arr2[100] = 100
console.log(arr2.length) // 101
```

因为最大下标是 100，所以长度变成 101，中间 1 到 99 是空位置。

还遇到过两个小错误：

```ts
let arr2: number[] = new Arry(10)
```

`Array` 少打了一个字母，改成 `Array` 就好了。

```ts
let arr = [100]
```

这里的 `[100]` 是“数组只有一个元素 100”，不是长度为 100 的数组。长度为 100 应该写 `new Array(100)`。

**和 C 对比：** C 的 `int arr[10]` 是固定长度，越界写入可能破坏其他内存；ArkTS 数组长度可以动态变化，越界读取会得到 `undefined`。C 里用 `malloc/free` 管理动态数组，ArkTS 不需要手动释放。

## 四、枚举和联合类型

枚举用来给一组固定常量起名字：

```ts
enum OrderStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
  CANCELED = 'CANCELED',
}
```

联合类型表示“这个值可能是几种类型之一”：

```ts
type Status = 'UNPAID' | 'PAID' | 'CANCELED'
let status: Status = 'UNPAID'
```

还可以包含 `null`：

```ts
let avPlayer: media.AVPlayer | null = null
```

**和 C 对比：**

- C 的 `enum` 通常就是一组整数常量；
- ArkTS 的 `enum` 可以是数字枚举，也可以是字符串枚举，运行时还能通过枚举成员访问；
- C 的 `union` 是多个成员共享同一块内存；
- ArkTS 的联合类型是类型层面的“或”，不会共享内存，运行时一个值只有一种类型。

因此，“TS 的联合类型和 C 的 union 相反”这个说法不对。它们都表达多种可能，但一个在类型系统，一个在内存布局。

## 五、null 和空引用

这周还看到了 `AVPlayer` 的写法：

```ts
let avPlayer: media.AVPlayer | null = null
avPlayer.play()
```

因为 `avPlayer` 可能是 `null`，直接调用 `play()` 会报错。需要先判断：

```ts
if (avPlayer !== null) {
  avPlayer.play()
}
```

或者：

```ts
avPlayer?.play()
```

**和 C 对比：** 这有点像 C 里的空指针 `NULL`，但 ArkTS 没有指针运算，也没有 `*`、`->`。`avPlayer` 保存的是对象引用，`null` 表示它还没有引用任何对象。

## 六、import 和 include

第一次看到 `import` 时，感觉有点像 C 的 `#include`：

```ts
import { AlertDialog } from '@kit.ArkUI'
import media from '@ohos.multimedia.media'
```

两者作用相近，都是让当前文件使用外部代码；但 `#include` 是预处理器把头文件内容包含进来，`import` 是模块系统只导入允许导出的内容。

**和 C 对比：** C 的 `#include` 更接近“把头文件放进来”；ArkTS 的 `import` 更接近“从模块里取名字”。ArkTS 还有命名导入和默认导入，C 的头文件没有这种模块作用域。

## 七、运算符号和调试

这周还记录了赋值、比较、算术、位运算和逻辑运算符。位运算和 C 基本一致，例如 `&`、`|`、`^`、`~`、`<<`、`>>`、`>>>`。逻辑运算用 `&&`、`||`、`!`。

调试方面，最大的问题是：代码里的 `console.log` 到底看哪里。

后来才分清：

- **Previewer** 预览：看 **PreviewerLog**；
- 模拟器或真机运行：看 **Log / Hilog**。

如果 Previewer 编译失败，代码不会执行，自然也没有日志。还要注意 `console.log` 写在 `onClick` 里，必须先点击按钮才会执行。

## 八、这周踩过的坑

1. 变量没有初始化，ArkTS 直接报错；
2. `Array` 写成 `Arry`，找不到名称；
3. 注释少写一个 `/`，被编译器当成除法运算符；
4. 多写一个大括号，导致后面出现二十多个连锁错误；
5. 把 `[100]` 当成“长度为 100 的数组”；
6. 还没点击按钮就找日志；
7. Previewer 编译失败，却以为是 `console.log` 不工作；
8. 把 PreviewerLog 和 Log 当成同一个面板。

其中大括号和注释的错误让我印象比较深：**错误数量很多，不代表问题很多，往往只是前面一个括号或符号写错了。**

## 九、这一周的总结

这周没有做复杂页面，主要围绕 `arktsdemo1` 练基础：

- 变量、布尔值、数字、进制；
- 字符串三种写法；
- 数组的长度、下标、越界和动态扩容；
- 枚举和联合类型；
- `null` 与对象引用；
- `import` 和 C 的 `include` 的区别；
- 运算符；
- DevEco 的 Previewer、PreviewerLog 和 Log。

我现在对 ArkTS 的感觉是：它看起来很像 TypeScript，但比普通 JavaScript 更严格；和 C 相比，它没有指针和手动内存管理，数组、字符串和引用都有自己的规则。

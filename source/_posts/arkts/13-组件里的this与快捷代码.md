---
title: 组件里的 this 与快捷代码
date: 2026-12-21
tags:
  - ArkTS
categories:
  - 博客素材
---

> 学习记录：2026-12-21

## 导读

- **概念**：`@Component struct` 里的 `this` 指当前组件实例；`this.message` 是这个组件自己的成员，不是自动生成的字符串。
- **关系**：是[类与对象](类与对象.md)里的 `this` 在组件中的用法；组件回调常写成[箭头函数](箭头函数.md)，箭头函数会沿用外层 `this`。
- **意义**：分清组件成员和局部变量，避免把自动补全的占位代码直接拿去用而报“属性不存在”，也能正确读写组件状态。

## 先看 C++ 的写法

C 没有类和成员函数，也没有 `this`。C++ 里有：

```cpp
class Counter {
private:
    int count = 0;
public:
    void add() {
        this->count++;   // this 是指向当前对象的指针
    }
};
```

C++ 用 `this->成员` 访问当前对象成员。ArkTS 组件里写成：

```ts
@Entry
@Component
struct SignPage {
  @State message: string = ''

  build() {
    Column() {
      Button('设置消息').onClick(() => {
        this.message = '已选择红烧肉'
        console.log(this.message)
      })
    }
  }
}
```

## ArkTS 的写法

C++ 的 `this` 是指针，用 `this->count`；ArkTS 组件里的 `this` 是当前组件实例的引用，用 `this.message`，没有 `->`，也没有指针运算。`@State message: string = ''` 是组件成员，`this.message` 指的就是它。点击按钮后先把 `this.message` 改为 `已选择红烧肉`，再输出；`console.log` 只写到日志区，不会显示在页面上。

## 预期输出

点击“设置消息”按钮后，日志区输出：

```text
已选择红烧肉
```

如果再在界面里写 `Text(this.message)`，`@State` 变化后界面文字也会跟着更新（具体刷新行为以当前 SDK/DevEco 为准）。不绑定到界面时，`@State` 仍然可以当组件成员使用。

## 没有定义成员会怎样

自动补全里经常出现：

```ts
this.message
```

它只是“当前组件有个 `message` 成员”的占位写法；如果组件里没有定义 `message`，直接用会报属性不存在。要先在 struct 里定义：

```ts
@State message: string = ''
```

然后再：

```ts
this.message = `您选择的食物是:${foodStr}`

this.getUIContext().getPromptAction().showDialog({
  message: this.message
})
```

这段会弹出一个提示框，`message` 就是刚才赋的值；不会在日志区自动输出内容。`showDialog` 的参数与可用性以当前 SDK/DevEco 为准。

## 也可以不用 this 保存消息

如果只是临时传一个字符串，可以用局部变量，不把它挂到组件成员上：

```ts
const msg = `您选择的食物是:${foodStr}`

this.getUIContext().getPromptAction().showToast({
  message: msg
})
```

这里仍然要用 `this.getUIContext()` 取 UI 上下文，但消息本身不需要 `this.msg`。`showToast` 的可用性和参数以当前 SDK/DevEco 为准。

## 回调里的 this

组件事件回调通常写成箭头函数 `onClick(() => { ... })`；箭头函数没有自己的 `this`，会沿用外层组件的 `this`，所以在回调里仍能写 `this.message`。如果不写成箭头函数，`this` 的指向会按调用方式变化，初学阶段容易拿不到组件成员；箭头函数规则见[箭头函数](箭头函数.md)。

## 和 C++ 的关键区别

| 事项 | C++ | ArkTS 组件 |
| --- | --- | --- |
| 当前对象 | `this` 是指针 | `this` 是当前组件实例 |
| 成员访问 | `this->message` | `this.message` |
| 指针含义 | 有指针，可做指针运算 | 没有指针运算 |
| 回调 | 可用 lambda，注意捕获 | 常用箭头函数，沿用外层 `this` |
| 成员定义 | 类里声明成员 | struct 里用 `@State` 或普通成员定义 |

## 新人常见错误

- 组件里没定义 `message`，就直接用 `this.message`：先写 `@State message: string = ''` 或其他成员声明；
- 把 `this.message` 当成自动生成的字符串：它只是成员引用，要自己赋值；
- 用 C++ 习惯写 `this->message`：ArkTS 用 `this.message`，没有 `->`；
- 为了省事什么都写成局部变量，结果界面绑定不到：需要反映到 UI 的状态要用 `@State` 成员，并通过 `this.` 读写；
- 在普通 `function()` 回调里写 `this.message`：`this` 指向可能变化；组件回调建议用箭头函数。

## 小练习

练习 1：预测输出。

```ts
// 组件里已定义 @State message: string = ''
Button('点我').onClick(() => {
  this.message = '已点击'
  console.log(this.message)
})
```

点击按钮后预期输出：`已点击`。

练习 2：修正下面的报错。

```ts
Button('点我').onClick(() => {
  this.message = '你好'
})
```

如果组件里没有定义 `message`，需要在 struct 中加：

```ts
@State message: string = ''
```

修改后再点击，成员可以被正常赋值；若同时加 `console.log(this.message)`，会输出 `你好`。

## 一句话

> 组件里的 `this` 是当前组件实例，`this.message` 要有定义才能用；回调优先用箭头函数，以继续访问组件的 `this`。

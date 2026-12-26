---
title: import 与 include
date: 2026-12-16
tags:
  - ArkTS
categories:
  - 博客素材
---

## 导读

- **概念**：`import` 从另一个模块中取出它 `export` 出来的类型、函数、类或组件；`#include` 是在预处理阶段把头文件内容包含进当前文件。两者都让当前文件使用外部代码，但机制不同。
- **关系**：这是跨文件使用类型、函数和类的基础；[类与对象](类与对象.md)里的 `export class Employee` 和 `import { Employee }` 就是模块用法；[AlertDialog 与 API 版本](12-AlertDialog与API版本.md)也提醒要注意从哪个模块导入。
- **意义**：把代码拆到不同文件，只暴露需要的成员，并保持模块作用域，比 C 头文件直接包含更不容易出现名字冲突和重复包含。

## 先看 C 的写法

```c
#include <stdio.h>
#include "my_math.h"

int main() {
    printf("%d\n", add(1, 2));
    return 0;
}
```

C 的 `#include` 会把头文件内容包含进来；`add` 的实现通常放在另一个 `.c` 文件，通过头文件声明、再链接到一起。`<>` 找系统或标准头文件，`""` 找本地头文件。

ArkTS 对应写法：

```ts
import { AlertDialog } from '@kit.ArkUI'
import media from '@ohos.multimedia.media'
```

## 跨文件导出和导入

假设 `common/math.ets` 里有：

```ts
export function add(a: number, b: number): number {
  return a + b
}
```

页面里用：

```ts
import { add } from '../common/math'
console.log(add(1, 2)) // 3
```

- `export`：把 `add` 暴露给其他模块；
- `import { add }`：按名称导入 `add`；
- `'../common/math'`：相对路径，`..` 表示上一级目录；照现有项目写法，路径里不写 `.ets` 后缀；
- 没有 `export` 的内容不能被别的文件导入。

导入多个成员时，大括号里用逗号分隔，例如 `import { Employee, Programmer } from '../common/Employee'`。相对路径从当前文件所在目录出发，`pages/` 下的页面引用 `common/` 下的文件要写 `../common/`。

## 命名导入和默认导入

```ts
import { AlertDialog } from '@kit.ArkUI'  // 命名导入
import media from '@ohos.multimedia.media' // 默认导入
```

- `{ AlertDialog }` 是命名导入，只取这一个导出；
- `media` 是默认导出，默认导出一个模块通常只有一个；
- 导入名要和导出方式对应：命名导出用 `{ }`，默认导出不写 `{ }`。

## 预期输出

下面调用导入的 `add`：

```ts
console.log(add(1, 2))
```

日志区输出 `3`。`import` 语句本身不输出；只写导入、不调用，日志区不会有新增内容。

## 和 C 的关键区别

| C 的 `#include` | ArkTS 的 `import` |
| --- | --- |
| 预处理器完成 | 模块系统完成 |
| 把头文件内容包含到当前文件 | 引入模块导出的内容 |
| 不能只取其中一个声明 | 可以按名称导入部分内容 |
| 用 `<>` 或 `""` 查找头文件 | 用 `@` 包名或相对路径查找模块 |
| 没有模块作用域 | 有模块作用域 |
| 常见内容是函数声明、宏、结构体 | 常见内容是类型、函数、组件、对象 |

C 里 `#include` 是文本包含式，宏和声明会进入当前文件，重复包含通常还要用头文件保护；ArkTS 的 `import` 只绑定你写出的导出成员，其他内容仍留在原模块里。C 的宏和 `#define` 在 ArkTS 里也不能照写，改用 `import`、常量或枚举。

C 的 `#include` 出错通常是找不到头文件或链接失败；ArkTS 的模块路径不对、导出名不对，会在编译阶段提示，具体报错文本以当前 SDK 为准。

## 新人常见错误

- 忘记在源文件加 `export`：只写 `function add`，别的文件就导入不到；
- 导出导入方式不匹配：`export class Employee` 是命名导出，要用 `import { Employee }`，不是 `import Employee`；
- 路径写错或大小写不一致：`../common/Employee` 写成 `../Common/employee`；
- 把 `#include` 或 `#define` 直接写进 ArkTS：没有预处理器，改用 `import`、常量或枚举；
- `import` 写在函数中间：它应放在文件顶部；
- 只看语法不看来源：`AlertDialog` 从哪里导入会影响类型，见[AlertDialog 与 API 版本](12-AlertDialog与API版本.md)。

## 小练习

练习 1：补全导入并写输出。

```ts
import { Employee } from '../common/Employee'
let emp = new Employee('xu', '男', 9000, 100)
console.log(emp.getIncome())
```

预期输出：`9100`（`sal + comm`）。

练习 2：下面写法为什么不对？

```ts
import Employee from '../common/Employee'
```

`Employee` 在 `Employee.ets` 里是 `export class Employee`，属于命名导出，应该写 `import { Employee } from '../common/Employee'`；`import Employee` 是按默认导出导入，和导出方式不匹配。

## 一句话

> C 的 `#include` 是把头文件内容包含进来，ArkTS 的 `import` 是按名字取出另一个模块 `export` 的内容；命名导入写 `{}`，默认导入不写。

---
title: Index.ets 代码记录
date: 2026-12-16
tags:
  - ArkTS
  - DevEco
categories:
  - 代码记录
---


> 来源：`entry/src/main/ets/pages/Index.ets`
> 记录时间：2026-12-16
> 说明：以下为当前 Index.ets 的全部代码，未改动。

```ts
import { AlertDialog } from '@kit.ArkUI';

@Entry
@Component
struct Index {
  @State message: string = 'Hello World';

  build() {
    Column(){

      Button('数字类型').onClick((event: ClickEvent) => {
        let n1:number = 10
        let n2:number =43.5
        let n3 =n1 +n2
        console.log('ken',n3)

        //进制表示
        //二进制、八进制、十六进制
        let b1:number = 0o17//八进制 15
        let b2:number = 0x17//十六进制 23
        let b3:number = 0b1111 //二进制数 15

        console.log('ken',b1,b2,b3)

        let bFlag: boolean = true
        let bFlag2:boolean = false
        let bFlag3:boolean = false

        console.log('ken',bFlag,bFlag2)
      })

      Button('字符串类型').onClick((event: ClickEvent) => {

        //字符串类型，本质上是字符的数组

        //字符串可以用三种方式括起来
        let s1:string = 'hello,this is demo';
        //最常用，不能直接换行，里面包含单引号时，需要转义（同时它不支持${}插值）
        let s2:string = "hello,this is demo";
        //和单引号基本一致，这两种基本没什么区别，选哪一种主要是看个人喜好，项目里最好统一风格
        let s3:string = `hello,this is demo`;//这个反单引号在键盘的左上角
        //支持插值
        let name = '小明';
        let msg = `你好，${name}`;

        //这种方式比用+拼接更方便
        let msg2 ='你好，'+ name;

        //可以换行
        let text = `第一行
        第二行`

      })
    }
    .height('100%')
    .width('100%')
  }
}
```



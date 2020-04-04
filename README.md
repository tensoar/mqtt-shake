[![Gitpod Ready-to-Code](https://img.shields.io/badge/Gitpod-Ready--to--Code-blue?logo=gitpod)](https://gitpod.io/#https://github.com/tensoar/MqttSub) 

<h1 align="center">MQTT SUB</h1>

<div align="center">一个简单的`mqtt`订阅客户端, 基于`electron`、`layui`, 支持解析`Google Protocol Buffers`协议消息(需要`proto`文件).</div>

## 关于解析`Google Protocol Buffers`协议消息

解析`gpb(Google Protocol Buffers)`协议的消息时，需提供`proto`消息体文件与主题-消息体题映射文件，主题-消息体映射文件是表明主题与`proto`消息体对应关系的一个`key-value`格式的合法`json`文件，`key`是主题(可以是合法的js正则表达式)，`value`是`proto`文件中主题对应的消息体名称。

例若有`mqtt`主题`
temperature_beijing`、`
temperature_tianjin`，以及`proto`文件如下：
```javascript
//temperature.proto
syntax = "proto3";

//主题temperature_xx对应的消息体
message Temperature {
    uint64 ts = 1;
    float t = 2;
}
```

则主题-消息体映射文件示例如下所示:
```javascript
{
    "^temperature_[a-zA-Z]+$": "Temperature"
}
```
<h1 align="center">MQTT SUB</h1>

<div align="center">一个简单的`mqtt`订阅客户端, 基于`electron`、`layui`, 支持解析`Google Protocol Buffers`协议消息(需要`proto`文件).</div>

## 关于解析`Google Protocol Buffers`协议消息

解析`GPB`内容时,需先在`GPB`管理页面中添加好`GPB`文件，然后添加订阅时负载类型选择`Google Protocal Buffers`，通过下拉框选择对应的`gpb`文件，然后在`gpb消息类型中`填写`gpb`文件中主题对应的消息体(`message`)的名称。
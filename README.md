# MQTT-shake

轻量级`MQTT`桌面客户端, 可在[release](https://github.com/tensoar/mqtt-shake/releases)中下载编译好的客户端.

## Project Setup

### 安装依赖

```bash
$ yarn
```

### 开发运行

```bash
$ yarn dev
```

### 编译客户端

```bash
# For windows
$ yarn build:win

# For macOS
$ yarn build:mac

# For Linux
$ yarn build:linux
```

## 主要功能说明

* 订阅发布
  * 订阅及发布消息。
* `GPB`支持
  * 支持`GPB`序列化与反序列化、`GPB`调试`发布`GPB`消息
* 内置`Broker`
  * 可创建`Broker`来进行本地测试

## 其他说明

在麒麟`V10`信创环境下，受`GPU`驱动影响，直接运行可能会报错，可下载`Unpacked`版本，禁用`GPU`加速并使用`X11`环境启动：

```bash
# 解压相应版本
mkdir mqtt-shake && tar zxvf mqtt-shake-linux-arm64-unpacked.tar.gz -C mqtt-shake --strip-components=1
# 进入解压后目录
cd mqtt-shake
# 禁用GPU加速并使用X11环境启动
./mqtt-shake --no-sandbox --disable-gpu --disable-gpu-sandbox --disable-gpu-compositing --ozone-platform=x11
```

## 截图

![main](./img/1.png)

![sub_pub](./img/2.png)

![broker](./img/3.png)

![gpb](./img/4.png)

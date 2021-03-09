import {existsSync} from 'fs';
import React from 'react';
import { Row, Col, Timeline, notification, Card, Button, Space, Drawer } from 'antd';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import * as mqtt from 'mqtt';
import * as protobuf from 'protobufjs';
import TextArea from 'antd/lib/input/TextArea';
import {SmileTwoTone, PlayCircleTwoTone, PauseCircleTwoTone} from '@ant-design/icons';

import {gpbDb} from '../lib/storage';
import Form from 'antd/lib/form/Form';

export default class Sub extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            timeLines: [],
            content: '',
            client: null,
            protoRoot: null,
            pause: false,
            protoType: null,
            drawerVisible: false,
            pauseIcon: <PauseCircleTwoTone twoToneColor="#eb2f96"/>,
            pauseText: '暂停',
            contentMaxHeigth: 670
        };
        this.componentDidMount = this.componentDidMount.bind(this);
        this.componentWillUnmount = this.componentWillUnmount.bind(this);
        this.publish = this.publish.bind(this);
        this.timeLineClicked = this.timeLineClicked.bind(this);
        this.resize = this.resize.bind(this);
        this.transTs2String = this.transTs2String.bind(this);
        console.log('height = ', this.state.contentMaxHeigth)
    }

    resize() {
        this.setState({contentMaxHeigth: window.innerHeight- 260})
        // console.log('height = ', Math.max(window.innerHeight - 280, 670))
    }

    transTs2String(content) {
        // console.log(content);
        // if (content.ts && typeof content.ts === 'object' && typeof content.ts.toInt === 'function') {
        //     content.ts = new Date(content.ts.toInt()).toLocaleTimeString();
        // } else {
        if (typeof content === 'object') {
            for (let key of Object.keys(content)) {
                // console.log(key, content)
                const value = content[key];
                if (key === 'ts' && typeof value === 'object' && typeof value.toNumber === 'function') {
                    // console.log('ts = ', value.toNumber(), new Date(value.toNumber()))
                    content[key] = new Date(value.toNumber()).toLocaleString();
                }else if (value instanceof Array) {
                    for (let item of value) {
                        this.transTs2String(item);
                    }
                }
            }
        }

        // }
    }

    async componentDidMount() {
        window.addEventListener('resize', this.resize)
        if (this.props.type === 'gpb') {
            const gpb = await gpbDb.findOneSync({_id: this.props.gpb});
            if (!gpb) {
                notification.error({
                    message: `GPB文件错误`,
                    description: '未找到对应的gpb文件记录,可能是相应的gpb文件被删除',
                    duration: 0
                })
            } else {
                if (!existsSync(gpb.path)) {
                    notification.error({
                        message: `GPB文件错误`,
                        description: `GPB文件不存在: ${gpb.path}`,
                        duration: 0
                    })
                } else {
                    try {
                        const msgRoot = protobuf.loadSync(gpb.path);
                        this.setState({protoRoot: msgRoot});
                        try {
                            const protoType = this.state.protoRoot.lookupType(this.props.messageType);
                            this.setState({protoType});
                        } catch (e) {
                            notification.error({
                                message: `GP类型加载`,
                                description: `GPB类型加载失败: ${this.props.messageType},可能是gpb中没有定义该类型消息，请检查`,
                                duration: 0
                            })
                        }
                    } catch (e) {
                        notification.error({
                            message: `GPB加载失败`,
                            description: `GPB加载失败: ${gpb.path},可能没有读取权限或不是合法的gpb文件`,
                            duration: 0
                        })
                    }
                }
            }
        }

        const client = mqtt.connect(`mqtt://${this.props.ip}:${this.props.port}`, {
            clean: true
        });
        client.on('connect', () => {
            notification.success({message: '连接成功 ...'});
            client.subscribe(this.props.topic, {
                qos: 1
            }, err => {
                if (err) {
                    notification.error({message: '订阅失败', description: err.message})
                } else {
                    notification.success({message: '订阅成功'})
                }
            })
        });
        client.on('error', err => {
            notification.error({message: '发生错误', description: err.message})
        });
        client.on('message', (topic, msg) => {
            if (this.state.pause) {
                return;
            }
            let message = null;
            if (this.state.timeLines.length > 500) {
                this.setState({timeLines: this.state.timeLines.slice(0, 500)});
            }
            if (this.props.type === 'json') {
                try {
                    message = JSON.parse(msg.toLocaleString());
                } catch (e) {
                    message = msg.toLocaleString();
                }
            } else if (this.props.type === 'gpb' && this.state.protoType) {
                try {
                    // const messageType = this.state.protoRoot.lookupType(this.props.messageType);
                    message = this.state.protoType.decode(msg);
                } catch (e) {
                    message = msg.toLocaleString();
                }
            } else {
                message = msg.toLocaleString();
            }
            // console.log('message = ', message);
            
            this.transTs2String(message);
            const time = new Date().toLocaleTimeString();
            let content = null;
            if (typeof message === 'object') {
                content = <ReactJson src={message} />
            } else if (typeof message === 'string') {
                try {
                    const tempObj = JSON.parse(message);
                    content = <ReactJson src={tempObj} />
                } catch (e) {
                    content = message
                }
            } else {
                content = message
            }
            // if (typeof content === 'object') {
                // if (content.ts && typeof content.ts === 'object' && typeof content.ts.toInt === 'function') {
                //     content.ts = new Date(content.ts.toInt()).toLocaleTimeString();
                // }
                // for (let key of content) {
                //     const value = content[key];
                //     if (key === 'ts' && typeof value === 'object' && value.ts && typeof value.ts === 'object' && typeof value.ts.toInt === 'function') {
                //         content[key] = new Date(value.ts.toInt()).toLocaleTimeString();
                //     }
                // }
            // }
            this.setState({
                timeLines: [{
                    topic,
                    time: time,
                    key: time + Math.random().toString(32).substring(2, 8),
                    content: content
                }, ...this.state.timeLines],
                content: content
            });
        });
        this.setState({client})
    }

    timeLineClicked(line) {
        this.setState({content: line.content});
    }

    publish(values) {
        const content = values.content;
        let payload = null;
        if (content) {
            if (this.props.type === 'gpb' && this.state.protoType) {
                let contentObj = null;
                try {
                    contentObj = JSON.parse(content);
                    try {
                        payload = this.state.protoType.encode(contentObj).finish();
                    } catch (e) {
                        notification.warn({message: '未以GPB格式发布', description: 'gpb加密序列化失败,转为普通字符串发布...'});
                        payload = Buffer.from(content, 'utf-8');
                    }
                } catch(e) {
                    notification.warn({message: '未以GPB格式发布', description: '转为JSON对象失败,转为普通字符串发布...'});
                    payload = Buffer.from(content, 'utf-8');
                }
            } else {
                payload = Buffer.from(content, 'utf-8');
            }
            this.state.client.publish(this.props.topic, payload);
        }
    }

    componentWillUnmount() {
        console.log('------unmount sub------')
        window.removeEventListener('resize', this.resize);
        if (this.state.client) {
            this.state.client.end({force: true});
        }
    }

    render() {
        return (
            <div style={{minHeight: '600px', overflow: 'auto'}}>
                <Row style={{marginLeft: 15}}>
                    <Col span={8}>
                        <Row>
                            <Col span={12}>
                                <Button icon={this.state.pauseIcon} onClick={() => {
                                    const pause = !this.state.pause
                                    this.setState({pause});
                                    if (pause) {
                                        this.setState({
                                            pauseIcon: <PlayCircleTwoTone />,
                                            pauseText: '继续'
                                        })
                                    } else {
                                        this.setState({
                                            pauseIcon: <PauseCircleTwoTone twoToneColor="#eb2f96"/>,
                                            pauseText: '暂停'
                                        })
                                    }
                                }}>{this.state.pauseText}</Button> &nbsp;
                                <Button onClick={() => this.setState({drawerVisible: !this.state.drawerVisible})}>发布</Button>
                            </Col>
                        </Row>
                        <br/>
                        <Row>
                            <Col span={24}>
                                <Timeline style={{overflow: 'auto', height: this.state.contentMaxHeigth + 'px'}}>
                                    {
                                        _.map(this.state.timeLines, line => {
                                            return (
                                                <Timeline.Item color="blue">
                                                    <Button type="link" onClick={() => this.timeLineClicked(line)}><SmileTwoTone />{line.topic}</Button>
                                                    <p>{line.time}</p>
                                                </Timeline.Item>
                                            )
                                        })
                                    }
                                </Timeline>
                            </Col>
                        </Row>
                    </Col>
                    <Col span={16}>
                        <Drawer
                            title='发布'
                            placement='top'
                            closable={true}
                            mask={false}
                            maskClosable={false}
                            visible={this.state.drawerVisible}
                            getContainer={false}
                            onClose={() => this.setState({drawerVisible: false})}
                            style={{position: 'relative', marginBottom: '20px'}}
                            height={320}
                        >
                            <Form
                                name="pubForm"
                                onFinish={this.publish}
                            >
                                <Form.Item
                                    label="发布内容"
                                    name="content"
                                >
                                    <TextArea rows={5} />
                                </Form.Item>
                                <Form.Item>
                                    <Button type="primary" htmlType="submit">
                                        发布
                                    </Button>
                                </Form.Item>
                            </Form>
                        </Drawer>
                        <Card style={{overflow: 'auto', height: this.state.contentMaxHeigth + 'px'}}>
                            {this.state.content}
                        </Card>
                    </Col>
                </Row>
            </div>
        )
    }
}
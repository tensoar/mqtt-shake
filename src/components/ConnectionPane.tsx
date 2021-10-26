import { ExclamationCircleOutlined, PauseCircleOutlined, PauseOutlined, PlusOutlined, RightCircleOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, Input, Modal, Row, Tabs, Timeline, Typography, Select } from "antd";
import { v1 as uuidV1 } from 'uuid';
import _ from "lodash";
import { DateTime } from "luxon";
import React, { useEffect, useState } from "react";
import Db from "../lib/db/db";

import Connection from "../lib/entity/Connection";
import Subscription from "../lib/entity/Subscription";
import ControllerEventEmitter from "../lib/event/ControllerEventEmitter";
import MqttMessageEventEmitter from "../lib/event/MqttMessageEventEmitter";
import { transDt2Ts } from "../lib/util/DateTimeUtil";
import MqttClientManagerUtil from "../lib/util/MqttClientManagerUtil";
import { sleep } from "../lib/util/ToolFuncUtil";
import SubscriptionPane from "./SubscriptionPane";

type ConnectionProps = {
    connection: Connection;
}

export default function ConnectionPane(props: ConnectionProps) {
    const {connection} = props;
    const [openSubscriptionOpen, setOpenSubscriptionOpen] = useState(false);
    // const [curMqttMessage, setCurMqttMessage] = useState<{topic: string, content: any, ts: string} | null>(null);
    // const [contentHeight, setContentHeight] = useState(650);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [activeSubTabKey, setActiveSubTableKey] = useState('');
    const [showGpbSelecter, setShowGpbSelecter] = useState(false);
    const [gpbFormSelecter, setGpbFormSelecter] = useState(<div></div>);

    useEffect(() => {
        if (showGpbSelecter) {
            Db.findManyGpbFiles({}).then(files => {
                setGpbFormSelecter(__ => (
                    <Form.Item
                        label="GPB File"
                        name="gpbFilePath"
                    >
                        <Select
                            placeholder="Please Select GPB File"
                        >
                            {files.map(file => (
                                <Select.Option value={file.path}>{file.alias}</Select.Option>
                            ))}
                            {/* <Select.Option value="json">JSON</Select.Option>
                            <Select.Option value="string">String</Select.Option>
                            <Select.Option value="json">GPB</Select.Option> */}
                        </Select>
                    </Form.Item>
                ))
            });
        } else {
            setGpbFormSelecter(<div></div>);
        }
    }, [showGpbSelecter]);

    const openSubscription = async (subForm: Record<string, any>) => {
        if (!subForm.topic) {
            ControllerEventEmitter.emitMessage('主题不能为空', 'error');
            return;
        }
        if (subForm.payloadType === 'gpb') {
            if (!subForm.gpbFilePath) {
                ControllerEventEmitter.emitMessage('未选择GPB文件', 'error');
                return;
            }
        }
        const subscription= new Subscription();
        subscription.id = uuidV1();
        subscription.key = subscription.id;
        subscription.alias = subForm.alias || subForm.topic;
        subscription.gpbFilePath = subForm.gpbFilePath || '';
        subscription.payloadType = subForm.payloadType || 'json';
        subscription.qos = 0;
        subscription.topic = subForm.topic;
        try {
            await MqttClientManagerUtil.subscript(connection.id, subscription);
            setSubscriptions(subs => [subscription, ...subs]);
            ControllerEventEmitter.emitMessage('订阅成功', 'success');
            setActiveSubTableKey(subscription.id);
        } catch (e) {
            ControllerEventEmitter.emitMessage('订阅失败', 'error');
        } finally {
            setOpenSubscriptionOpen(false);
        }
    }

    const closeSubscription = async (id: string) => {
        try {
            const sub = subscriptions.find(s => s.id === id);
            await MqttClientManagerUtil.unsubscript(connection.id, sub!);
            setSubscriptions(subs => {
                _.remove(subs, sub => sub.id === id);
                return [...subs];
            });
            await sleep(1.2);
            const filterSubs = _.filter(subscriptions, sub => sub.id !== id && sub.key !== activeSubTabKey);
            setActiveSubTableKey(filterSubs.length ? filterSubs[0].key : '');
            ControllerEventEmitter.emitMessage(`已取消订阅`, 'warning');
        } catch(e) {
            ControllerEventEmitter.emitNotification('取消订阅失败', `取消订阅失败: ${JSON.stringify(e)}`);
        }
    }

    const editSubscriptionTab = (e:  React.MouseEvent | React.KeyboardEvent | string, action: 'remove' | 'add') => {
        const targetKey = e as string;
        console.log('target action = ', targetKey, action)
        if (action === 'add') {
            setOpenSubscriptionOpen(true);
        } else if (action === 'remove') {
            Modal.confirm({
                title: 'Close Connection',
                icon: <ExclamationCircleOutlined />,
                content: 'Sure to close connection?',
                okText: 'OK',
                cancelText: 'CANCEL',
                onOk: () => closeSubscription(targetKey)
            });
        }
    }

    return (
        <div style={{overflow: 'auto'}}>
            <Button icon={<PlusOutlined />} onClick={() => setOpenSubscriptionOpen(true)}>New Subscription</Button>
            {/* &nbsp;&nbsp; */}
            {/* <Button icon={pauseButtonIcon} onClick={() => setPauseRender(p => !p)}>Pause</Button> */}
            <br/><br/>
            <Tabs
                tabPosition="left"
                type="editable-card"
                activeKey={activeSubTabKey}
                onEdit={editSubscriptionTab}
                onChange={((key) => setActiveSubTableKey(key))}
            >
                {subscriptions.map(subscription => (
                    <Tabs.TabPane tab={subscription.alias} key={subscription.id} closable>
                        <SubscriptionPane subscription={subscription} connection={connection} />
                    </Tabs.TabPane>
                ))}
            </Tabs>
            <Modal
                title="Open Subscription"
                visible={openSubscriptionOpen}
                footer={null}
                closable={false}
                // onOk={(values) => }
                // onCancel={() => setAddConnectionModalOpen(false)}
            >
                <Form
                    labelCol={{span: 4}}
                    wrapperCol={{span: 18}}
                    onFinish={openSubscription}
                >
                    <Form.Item
                        label="Topic"
                        name="topic"
                        // initialValue={curConnectionItem ? curConnectionItem.host : 'localhost'}
                        rules={[{required: true, message: 'please input topic'}]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        label="Type"
                        name="payloadType"
                    >
                        <Select
                            placeholder="Please Select Payload Type"
                            onChange={(value, option) => setShowGpbSelecter(value === 'gpb')}
                        >
                            <Select.Option value="json">JSON</Select.Option>
                            <Select.Option value="string">String</Select.Option>
                            <Select.Option value="gpb">GPB</Select.Option>
                        </Select>
                    </Form.Item>
                    {gpbFormSelecter}
                    <Form.Item style={{paddingLeft: 30}}>
                        <Button type="primary" htmlType='submit'>
                            SAVE
                        </Button>&nbsp;&nbsp;&nbsp;&nbsp;
                        <Button type="primary" onClick={() => {
                            setOpenSubscriptionOpen(__ => false);
                        }}>
                            CANCEL
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}

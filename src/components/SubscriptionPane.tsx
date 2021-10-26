import { Card, Col, Menu, Row, Tabs, Timeline, Typography } from "antd";
import { DateTime } from "luxon";
import React, { useEffect, useState } from "react";
import ReactJson from 'react-json-view';

import Connection from "../lib/entity/Connection";
import Subscription from "../lib/entity/Subscription";
import MqttMessageEventEmitter from "../lib/event/MqttMessageEventEmitter";
import { transDt2Ts } from "../lib/util/DateTimeUtil";

import '../styles/SubscriptionPane.scss';

type SubscriptionProps = {
    subscription: Subscription;
    connection: Connection
}

export default function SubscriptionPane(props: SubscriptionProps) {
    const MAX_MESSAGES_LENGTH = 200;
    const { subscription, connection } = props;
    const [curMqttMessage, setCurMqttMessage] = useState<{topic: string, content: any, ts: string} | null>(null);
    const [contentHeight, setContentHeight] = useState(700);
    const [mqttMessages, setMqttMessages] = useState<Array<{topic: string, content: any, ts: string}>>([]);

    const resizeContent = () => {
        setContentHeight(window.innerHeight- 260);
    }

    useEffect(() => {
        const messageListener = (topic: string, content: any) => {
            setMqttMessages(mms => {
                return [{topic, content, ts: transDt2Ts(DateTime.local())}, ...(mms.length > MAX_MESSAGES_LENGTH ? mms.slice(0, 200) : mms)];
            })
        }
        MqttMessageEventEmitter.addMessageListener(subscription.id, messageListener);
        window.addEventListener('resize', resizeContent);
        return () => {
            window.removeEventListener('resize', resizeContent);
            MqttMessageEventEmitter.removeMessageListener(connection.id, messageListener);
        }
    }, []);

    return (
        <div>
            <Row>
                <Col span={8} style={{height: contentHeight, overflow: 'auto'}}>
                    <Timeline style={{height: contentHeight, overflow: 'auto'}}>
                        {mqttMessages.map(msg => (
                            <Timeline.Item color="green">
                                <Typography.Title level={5} onClick={() => setCurMqttMessage(msg)}>{msg.topic}</Typography.Title>
                                <Typography.Text>{msg.ts}</Typography.Text>
                            </Timeline.Item>
                        ))}
                    </Timeline>
                </Col>
                <Col span={16}>
                    <Card style={{height: contentHeight, overflow: 'auto'}}>
                        <Card.Meta
                            title={curMqttMessage ? curMqttMessage.topic : ''}
                            description={curMqttMessage ? curMqttMessage.ts : ''}
                        />
                        <div id="content-card">
                            <br/>
                            {curMqttMessage ? (typeof curMqttMessage.content === "object"? <ReactJson src={curMqttMessage.content} /> : curMqttMessage.content) : ''}
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    )
}

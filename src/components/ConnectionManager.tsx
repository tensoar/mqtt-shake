import React, { useEffect, useState } from "react";
import { Button, Form, Input, Modal, Popconfirm, Table, Typography } from 'antd';
import { v1 as uuidV1 } from 'uuid';
import * as _ from 'lodash';

import Db, { } from "../lib/db/db";
import Connection from "../lib/entity/Connection";
import { PlusOutlined } from "@ant-design/icons";
import ControllerEventEmitter from "../lib/event/ControllerEventEmitter";

export default function ConnectionManager() {
    const [connectionItems, setConnectionItems] = useState<Connection[]>([]);
    const [curConnectionId, setCurConnectionId] = useState('');
    const [addConnectionModalOpen, setAddConnectionModalOpen] = useState(false);
    const [topics, setTopics] = useState([])

    useEffect(() => {
        Db.getAllConnections().then(connections => {
            connections.forEach(conn => conn.key = conn.id)
            setConnectionItems(__ => [...connections]);
        });
        const addConnectionListener = () => {
            setAddConnectionModalOpen(__ => true);
        }
        ControllerEventEmitter.addAddConnectionListener(addConnectionListener);
        return () => {
            ControllerEventEmitter.removeAddConnectionListener(addConnectionListener);
        }
    }, []);

    const editConnection = (key: string) => {
        const conn = connectionItems.find(item => item.key === key);
        if (!conn) {
            alert('发生异常,emm...');
        };
        setCurConnectionId(__ => key);
        setAddConnectionModalOpen(true);
    }

    const saveConnection = async (connectionItem: Connection) => {
        console.log('connectionItem = ', connectionItem)
        if (curConnectionId && curConnectionId.length) {
            connectionItem.key = curConnectionId;
            if (!connectionItem.id) {
                connectionItem.id = connectionItem.key;
            }
            await Db.updateConnection(connectionItem);
            setConnectionItems(items => {
                _.remove(items, item => item.key === connectionItem.key);
                return [{...connectionItem}, ...items];
            })
        } else {
            const connection = new Connection();
            connection.host = connectionItem.host as string;
            connection.alias = connectionItem.alias || `${connectionItem.host}:${connectionItem.port}`;
            connection.port = parseInt(connectionItem.port as any);
            connection.id = uuidV1();
            connection.key = connection.id;
            const conn = await Db.insertConnection(connection);
            setConnectionItems(items => [conn, ...items]);
        }
        setAddConnectionModalOpen(__ => false);
        setCurConnectionId(__ => '');
    }

    const deleteConnection = (key: React.Key) => {
        setConnectionItems(items => {
            _.remove(items, item => item.key === key);
            return [...items];
        });
        Db.deleteConnectionById(key as string);
    }

    const openConnection = (key: string) => {
        ControllerEventEmitter.emitOpenConnection(key);
    }

    const connectionColums = [
        {
            title: 'Alias',
            dataIndex: 'alias',
            editable: true,
        },{
            title: 'Host',
            dataIndex: 'host',
            editable: true,
        },{
            title: 'Port',
            dataIndex: 'port',
            editable: true,
        },{
            title: 'Operation',
            dataIndex: 'operation',
            render: (_: any, item: Connection) => {
                return (
                    <span>
                        <Button type='link' onClick={() => openConnection(item.key || '')} style={{ marginRight: 8 }}>
                            Connect
                        </Button>
                        <Button type='link' onClick={() => editConnection(item.key || '')} style={{ marginRight: 8 }}>
                            Edit
                        </Button>
                        <Popconfirm title="Sure to delete?" onConfirm={() => deleteConnection(item.key || '')}>
                            <a>Delete</a>
                        </Popconfirm>
                    </span>
                  );
            }
        }
    ];

    return (
        <div>
            <Button
                icon = {<PlusOutlined />}
                onClick={() => {
                    setCurConnectionId(__ => '');
                    setAddConnectionModalOpen(true)
                }}
            >
                New Connection
            </Button>
            <br/><br/>
            <Table dataSource={connectionItems} columns={connectionColums} />;
            <Modal
                title="Operate Connection"
                visible={addConnectionModalOpen}
                footer={null}
                closable={false}
                // onOk={(values) => }
                // onCancel={() => setAddConnectionModalOpen(false)}
            >
                <Form
                    labelCol={{span: 4}}
                    wrapperCol={{span: 18}}
                    onFinish={saveConnection}
                >
                    <Form.Item
                        label="id"
                        name="id"
                        rules={[{required: false}]}
                        // initialValue={curConnectionItem ? curConnectionItem.id : 'localhost'}
                        hidden={true}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        label="Alias"
                        name="alias"
                        // initialValue={curConnectionItem ? curConnectionItem.alias : 'localhost'}
                        rules={[{required: false}]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        label="Host"
                        name="host"
                        // initialValue={curConnectionItem ? curConnectionItem.host : 'localhost'}
                        rules={[{required: true, message: 'please input server host'}]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        label="Port"
                        name="port"
                        // initialValue={curConnectionItem ? curConnectionItem.port : 1883}
                        rules={[{required: true, message: 'please input server port'}]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item style={{paddingLeft: 30}}>
                        <Button type="primary" htmlType='submit'>
                            SAVE
                        </Button>&nbsp;&nbsp;&nbsp;&nbsp;
                        <Button type="primary" onClick={() => {
                            setCurConnectionId(__ => '');
                            setAddConnectionModalOpen(__ => false);
                        }}>
                            CANCEL
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );

}

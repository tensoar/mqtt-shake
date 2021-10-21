import React, { useEffect, useState } from "react";
import { Button, Form, Input, Modal, Popconfirm, Table, Typography } from 'antd';
import { v1 as uuidV1 } from 'uuid';

import Db, { } from "../lib/db/db";
import Connection from "../lib/entity/Connection";

export default function ConnectionManager() {
    const [form] = Form.useForm();
    const [connectionItems, setConnectionItems] = useState<Connection[]>([]);
    const [curConnectionItem, setCurConnectionItem] = useState<Connection | null | undefined>(null);
    const [addConnectionModalOpen, setAddConnectionModalOpen] = useState(false);

    const editConnection = (key: React.Key) => {
        const conn = connectionItems.find(item => item.key === key);
        if (!conn) {
            alert('发生异常,emm...');
        };
        setCurConnectionItem(conn);
        setAddConnectionModalOpen(true);
    }

    const saveConnection = (connectionItem: Connection) => {
        if (connectionItem.id) {

        } else {
            const connection = new Connection();
            connection.host = connectionItem.host as string;
            connection.alias = connectionItem.alias || `${connectionItem.host}:${connectionItem.port}`;
            connection.port = parseInt(connectionItem.port as any);
            connection.id = uuidV1();
            connection.key = connection.id;
            Db.insertConnection(connection);
            setConnectionItems(items => [connection, ...items]);
        }
        setAddConnectionModalOpen(false);
        setCurConnectionItem(null);
    }

    const deleteConnection = (key: React.Key) => {

    }

    useEffect(() => {
        const connections = Db.getAllConnections();
        connections.forEach(conn => conn.key = conn.id)
        setConnectionItems(__ => connections);
    }, []);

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
            <Table dataSource={connectionItems} columns={connectionColums} />;
            <Modal
                title="Operate Connection"
                visible={addConnectionModalOpen}
                // onOk={(values) => }
                // onCancel={() => setAddConnectionModalOpen(false)}
            >
                <Form
                    labelCol={{span: 8}}
                    wrapperCol={{span: 16}}
                    onFinish={saveConnection}
                >
                    <Form.Item
                        label="id"
                        name="id"
                        rules={[{required: false}]}
                        hidden={true}
                    >
                        <Input defaultValue={curConnectionItem ? curConnectionItem.id : 'localhost'} />
                    </Form.Item>
                    <Form.Item
                        label="Alias"
                        name="alias"
                        rules={[{required: false}]}
                    >
                        <Input defaultValue={curConnectionItem ? curConnectionItem.alias : 'localhost'} />
                    </Form.Item>
                    <Form.Item
                        label="Host"
                        name="host"
                        rules={[{required: true, message: 'please input server host'}]}
                    >
                        <Input defaultValue={curConnectionItem ? curConnectionItem.host : 'localhost'} />
                    </Form.Item>
                    <Form.Item
                        label="Port"
                        name="hort"
                        rules={[{required: false, message: 'please input server port', type: 'integer'}]}
                    >
                        <Input defaultValue={curConnectionItem ? curConnectionItem.port : 1883} />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType='submit'>
                            SAVE
                        </Button>
                        <Button type="primary">
                            CANCEL
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );

}

// export default function ConnectionManager() {
//     const [form] = Form.useForm();
//     const [connections, setConnections] = useState<ConnectionItem[]>([]);
//     const [editingKey, setEditingKey] = useState<React.Key>('');

//     const isEditing = (item: ConnectionItem) => item.key === editingKey;

//     const edit = (item: ConnectionItem) => {
//         form.setFieldsValue({...item});
//         setEditingKey(item.key);
//     }

//     const cancelEdit = () => setEditingKey('');

//     const saveConnectionChange = async (key: React.Key) => {
//         try {
//             const conn = (await form.validateFields()) as ConnectionItem;
//             const newConns = [...connections];
//             const index = newConns.findIndex(item => item.key === key);
//             if (index > -1) {
//                 const item = newConns[index];
//                 newConns.splice(index, 1, {
//                     ...item,
//                     ...conn
//                 });
//             } else {
//                 newConns.push(conn);
//             }
//             setConnections(newConns);
//             setEditingKey('');
//         } catch (e) {
//             alert('保存失败');
//         }
//     }

//     const connectionColums = [
//         {
//             title: 'Alias',
//             dataIndex: 'alias',
//             editable: true,
//         },{
//             title: 'Address',
//             dataIndex: 'host',
//             editable: true,
//         },{
//             title: 'Port',
//             dataIndex: 'port',
//             editable: true,
//         },{
//             title: 'Operation',
//             dataIndex: 'operation',
//             render: (_: any, item: ConnectionItem) => {
//                 const editable = isEditing(item);
//                 return editable ? (
//                     <span>
//                       <Button type='link' onClick={() => saveConnectionChange(item.key)} style={{ marginRight: 8 }}>
//                         Save
//                       </Button>
//                       <Popconfirm title="Sure to cancel?" onConfirm={cancelEdit}>
//                         <a>Cancel</a>
//                       </Popconfirm>
//                     </span>
//                   ) : (
//                       <span>
//                         <Typography.Link disabled={editingKey !== ''} onClick={() => edit(item)}>
//                             Edit
//                         </Typography.Link>
//                         <Typography.Link disabled={editingKey !== ''} onClick={() => edit(item)}>
//                             Delete
//                         </Typography.Link>
//                       </span>
//                   );
//             }
//         }
//     ];

//     const mergedColumns = connectionColums.map(col => {
//         if (!col.editable) {
//             return col;
//         }
//         return {
//             ...col,
//             onCell: (record: ConnectionItem) => ({
//                 record,
//                 inputType: col.dataIndex === 'age' ? 'number' : 'text',
//                 dataIndex: col.dataIndex,
//                 title: col.title,
//                 editing: isEditing(record),
//             }),
//         };
//       });

//     useEffect(() => {
//         const results = Db.realm.objects(SchemaName.Connection);
//         const conns: ConnectionItem[] = [];
//         for (let res of results) {
//             const obj = res.toJSON();
//             obj.key = obj.id;
//             conns.push(obj);
//         }
//         setConnections(__ => conns);
//     }, []);

//     return (
//         <div>
//             <Form form={form} component={false}>
//                 <Table
//                     components={{
//                     body: {
//                         cell: EditableCell,
//                     },
//                     }}
//                     bordered
//                     dataSource={connections}
//                     columns={mergedColumns}
//                     rowClassName="editable-row"
//                     pagination={{
//                         onChange: cancelEdit,
//                     }}
//                 />
//                 </Form>
//         </div>
//     );

// }

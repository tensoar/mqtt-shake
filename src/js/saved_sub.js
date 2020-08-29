import React from 'react';
import { Button, Popconfirm, Layout, Table, Input, Form, Upload, notification, message, Row, Col } from "antd";
import { UploadOutlined  } from '@ant-design/icons';
import Modal from 'antd/lib/modal/Modal';
import * as _ from 'lodash';

import { subDb } from '../lib/storage';
import { ipcRenderer } from 'electron';

export default class SavedSub extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            savedSubs: [],
            tableLoading: true,
            columns: [
                {
                    title: '备注',
                    dataIndex: 'note',
                    width: 150
                },{
                    title: 'Ip',
                    dataIndex: 'ip',
                    width: 150
                },{
                    title: '端口',
                    dataIndex: 'port'
                },{
                    title: '主题',
                    dataIndex: 'topic'
                },{
                    title: '负载类型',
                    dataIndex: 'type'
                },{
                    title: '操作',
                    dataIndex: 'operation',
                    render: (__, record) => {
                        return (
                            <Row>
                                <Col span={12}>
                                    <Button onClick={() => this.openSub(record)}>打开</Button>
                                    {/* <Popconfirm title="确定删除?" okText="Yes" cancelText="No" onConfirm={() => this.openSub(record)}>
                                        <a href="#">打开</a>
                                    </Popconfirm> */}
                                </Col>
                                <Col span={12}>
                                    <Popconfirm title="确定删除?" okText="Yes" cancelText="No" onConfirm={() => this.deleteSub(record)}>
                                        <a href="#">删除</a>
                                    </Popconfirm>
                                </Col>
                            </Row>
                        );
                    }
                }
            ]
        };
        this.componentDidMount = this.componentDidMount.bind(this);
        this.deleteSub = this.deleteSub.bind(this);
    }

    openSub(record) {
        ipcRenderer.send('open_sub', record.note);
    }

    async deleteSub(record) {
        this.setState({tableLoading: true});
        await subDb.removeSync({note: record.note});
        this.setState({savedSubs: _.filter(this.state.savedSubs, it => it.note !== record.note)});
        this.setState({tableLoading: false});
    }

    async componentDidMount() {
        const subRecords = await subDb.findAllSync();
        this.setState({savedSubs: _.map(subRecords, it => _.assignIn(it, {key: it._id}))});
        this.setState({tableLoading: false});
        ipcRenderer.on('reload_saved_sub', async event => {
            const subRecords = await subDb.findAllSync();
            this.setState({savedSubs: _.map(subRecords, it => _.assignIn(it, {key: it._id}))});
        })
    }

    render() {
        return (
            <Table columns={this.state.columns} dataSource={this.state.savedSubs} pagination={{pageSize: 20}} loading={this.state.tableLoading} />
        )
    }
}
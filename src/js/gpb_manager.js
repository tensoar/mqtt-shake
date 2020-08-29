import React from 'react';
import { Button, Popconfirm, Layout, Table, Input, Form, Upload, notification, message, Row, Col } from "antd";
import { UploadOutlined  } from '@ant-design/icons';
import Modal from 'antd/lib/modal/Modal';
import * as _ from 'lodash';

import { gpbDb } from '../lib/storage';
import { ipcRenderer } from 'electron';

export default class GpbManager extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            addGpbModalVisible: false,
            confirmLoading: false,
            gpbFiles: [],
            tableLoading: true,
            columns: [
                {
                    title: '备注',
                    dataIndex: 'note',
                    width: 150
                },{
                    title: '名称',
                    dataIndex: 'name',
                    width: 150
                },{
                    title: '路径',
                    dataIndex: 'path'
                },{
                    title: '操作',
                    dataIndex: 'operation',
                    render: (__, record) => {
                        return (
                            <Popconfirm title="确定删除?" okText="Yes" cancelText="No" onConfirm={() => this.deleteGpb(record)}>
                                <a href="#">删除</a>
                            </Popconfirm>
                        );
                    }
                }
            ],
            uploadFileList: []
        };
        this.formRef = React.createRef();
        this.addGpb = this.addGpb.bind(this);
        this.cancelAddGpb = this.cancelAddGpb.bind(this);
        this.componentDidMount = this.componentDidMount.bind(this);
        this.deleteGpb = this.deleteGpb.bind(this);
        this.handleUploadChange = this.handleUploadChange.bind(this);
    }

    
    async addGpb(values) {
        if (!values.gpb) {
            message.error('未选择GPB文件');
            this.setState({confirmLoading: false});
            return;
        }
        let fileList = values.gpb.fileList;
        if (!fileList || fileList.length === 0) {
            message.error('未选择GPB文件');
            this.setState({confirmLoading: false});
            return;
        }
        const gpbFile = fileList[0];
        this.setState({confirmLoading: true});
        if (!values.note) {
            message.error(`未填写备注`);
            this.setState({confirmLoading: false});
            return;
        }
        const note = values.note;
        const checkGpb = await gpbDb.findOneSync({ note });
        if (checkGpb) {
            message.error(`备注已存在`);
            this.setState({confirmLoading: false});
            return;
        }
        const newDoc = await gpbDb.insertSync({
            note,
            name: gpbFile.name,
            path: gpbFile.originFileObj.path
        });
        if (newDoc) {
            this.setState({gpbFiles: [...this.state.gpbFiles, _.assignIn(newDoc, {key: newDoc._id})]});
        }
        
        this.setState({
            addGpbModalVisible: false,
            confirmLoading: false,
            uploadFileList: []
        });
        this.formRef.current.resetFields();
    }

    handleUploadChange(values) {
        let fileList = values.fileList;
        if (fileList.length > 1) {
            fileList = fileList.slice(-1);
        }
        this.setState({uploadFileList: fileList});
    }

    async deleteGpb(record) {
        this.setState({tableLoading: true});
        await gpbDb.removeSync({note: record.note});
        this.setState({gpbFiles: _.filter(this.state.gpbFiles, it => it.note !== record.note)});
        this.setState({tableLoading: false});
        notification.warning({
            message: '已删除',
            description: '已删除条目',
            duration: 2
        });
    }

    cancelAddGpb() {
        this.setState({
            addGpbModalVisible: false
        });
        this.formRef.current.resetFields();
        notification.warning({
            message: '已取消',
            description: '已取消添加',
            duration: 2,
            uploadFileList: []
        });
    }

    async componentDidMount() {
        const gpbFiles = await gpbDb.findAllSync();
        this.setState({gpbFiles: _.map(gpbFiles, it => _.assignIn(it, {key: it._id}))});
        this.setState({tableLoading: false});
    }

    render() {
        return (
            <div>
                <Modal
                    title="添加GPB"
                    visible={this.state.addGpbModalVisible}
                    confirmLoading = {this.state.confirmLoading}
                    footer={null}
                >
                    <Form 
                        name="addGpbForm"
                        ref={this.formRef}
                        onFinish={this.addGpb}>
                            <Form.Item
                                label="备注"
                                name="note"
                                rules={[{required: true, message: "请填写备注信息"}]}
                            >
                                <Input />
                            </Form.Item>
                            <Form.Item
                                label="选择GPB"
                                name="gpb"
                            >
                                <Upload fileList={this.state.uploadFileList} onChange={this.handleUploadChange}>
                                    <Button>
                                        <UploadOutlined /> 选择GPB文件
                                    </Button>
                                </Upload>
                            </Form.Item>
                            <br/>
                            <Row>
                                <Col span={12}>
                                    <Form.Item>
                                        <Button type="primary" htmlType="submit">
                                            确定
                                        </Button>
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item>
                                        <Button type="waining" htmlType="button" onClick={this.cancelAddGpb}>
                                            取消
                                        </Button>
                                    </Form.Item>
                                </Col>
                            </Row>
                    </Form>
                </Modal>
                <Button type="primary" onClick={() => this.setState({addGpbModalVisible: true})}>添加GPB</Button>
                <Table columns={this.state.columns} dataSource={this.state.gpbFiles} pagination={{pageSize: 20}} loading = {this.state.tableLoading} />
            </div>
        )
    }
}

// window.onload = () => {
//     ReactDOM.render(<GpbManager />, document.getElementById('gpb_manager'));
// }
import { PlusOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Modal, Popconfirm, Table, Form, Upload, Input } from "antd";
import _, { values } from "lodash";
import React, { useEffect, useState } from "react";
import { v1 as uuidV1 } from 'uuid';
import Db from "../lib/db/db";
import GPBFile from "../lib/entity/GPBFile";
import ControllerEventEmitter from "../lib/event/ControllerEventEmitter";

export default function GpbManager() {

    const [gpbFiles, setGpbFiles] = useState<GPBFile[]>([]);
    const [addGpbModalOpen, setAddGpbModalOpen] = useState(false);
    const [uploadFileList, setUploadFileList] = useState<any[]>([]);

    const deleteGpbFile = (id: string) => {
        setGpbFiles(files => {
            _.remove(files, file => file.id === id);
            return [...files];
        })
        Db.deleteGpbFiles({id});
    }

    const onUploadChange = (values: {fileList: any[]}) => {
        let {fileList} = values;
        if (fileList.length > 1) {
            fileList = fileList.slice(-1);
        }
        setUploadFileList(__ => [...fileList]);
    }

    const addGpbFile = async (values: Record<string, any>) => {
        if (!values.gpbFile) {
            ControllerEventEmitter.emitMessage('未选择文件', 'error');
            return;
        }
        const fileList = values.gpbFile.fileList as any[];
        if (!fileList || fileList.length === 0) {
            ControllerEventEmitter.emitMessage('未选择文件', 'error');
            return;
        }
        const file = fileList[0];
        const gpbFile = new GPBFile();
        gpbFile.alias = values.alias;
        gpbFile.path = file.originFileObj.path;
        gpbFile.id = uuidV1();
        gpbFile.key = gpbFile.id;
        try {
            await Db.addGpFile(gpbFile);
            setGpbFiles(files => [gpbFile, ...files]);
        } catch (e) {
            ControllerEventEmitter.emitMessage('GPB文件添加失败', 'error');
        } finally {
            setAddGpbModalOpen(__ => false);
        }
    }

    useEffect(() => {
        Db.findManyGpbFiles({}).then(files => setGpbFiles(__ => files)); 
    }, []);

    const gpbColums = [
        {
            title: 'Alias',
            dataIndex: 'alias',
            editable: true,
        },{
            title: 'Path',
            dataIndex: 'path',
            editable: true,
        },{
            title: 'Operation',
            dataIndex: 'operation',
            render: (_: any, item: GPBFile) => {
                return (
                    <span>
                        <Popconfirm title="Sure to delete?" onConfirm={() => deleteGpbFile(item.key || '')}>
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
                onClick={() => setAddGpbModalOpen(true)}
            >
                Add GPB
            </Button>
            <br/><br/>
            <Table dataSource={gpbFiles} columns={gpbColums} />;
            <Modal
                title="Add GPB File"
                visible={addGpbModalOpen}
                footer={null}
                closable={false}
            >
                <Form
                    labelCol={{span: 4}}
                    wrapperCol={{span: 18}}
                    onFinish={addGpbFile}
                >
                    <Form.Item
                        label="Alias"
                        name="alias"
                        // initialValue={curConnectionItem ? curConnectionItem.host : 'localhost'}
                        rules={[{required: true, message: 'please input alias'}]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        label="Gpb File"
                        name="gpbFile"
                    >
                        <Upload
                            fileList={uploadFileList}
                            onChange={onUploadChange}
                        >
                            <Button icon={<UploadOutlined />}>
                                Select GPB File
                            </Button>
                        </Upload>
                    </Form.Item>
                    <Form.Item style={{paddingLeft: 30}}>
                        <Button type="primary" htmlType='submit'>
                            SAVE
                        </Button>&nbsp;&nbsp;&nbsp;&nbsp;
                        <Button type="primary" onClick={() => {
                            setAddGpbModalOpen(__ => false);
                        }}>
                            CANCEL
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}

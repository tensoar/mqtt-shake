import React, { useEffect, useState } from "react";
import { Button, Col, Dropdown, Menu, Row, Typography } from "antd";

import SubscriptionItem from "./SubscriptionItem";
import { MoreOutlined } from "@ant-design/icons";
import Connection from "../lib/entity/Connection";

type ConnectionProps = {
    connection: Connection;
    connectionId: string;
}

export default function ConnectionItem(props: ConnectionProps) {
    const { connection, connectionId } = props;
    const [addSubDialogOpen, setAddSubDialogOpen] = useState(false);
    const [subscriptionItems, setSubscriptionItems] = useState<(Element | JSX.Element)[]>([]);

    console.log('connection11 = ', connection);

    useEffect(() => {
        setSubscriptionItems(items => [...items, <SubscriptionItem subscriptionId={new Date().getTime().toString()} />]);
    }, []);

    const newSubscription = (e: React.MouseEvent<HTMLElement, MouseEvent>) => {
        e.stopPropagation();
        alert('new subscription');
    }

    const createDropdownMenu = (
        <Menu>
            <Menu.Item>
                <Button type='text'>Open History</Button>
            </Menu.Item>
            <Menu.Item>
                <Button type='text' onClick={(e) => newSubscription(e)}>New Subscription</Button>
            </Menu.Item>
        </Menu>
    );

    return (
        <Menu.SubMenu
            key={connectionId || '00909'}
            // style={{
            //     height: '80px !important'
            // }}
            title={
                <Row>
                    <Col span={20} style={{paddingTop: 5}}>
                        <Typography.Title level={5} style={{paddingLeft: 15}} ellipsis>
                            {connection.id}
                        </Typography.Title>
                    </Col>
                    <Col span={4} >
                        <Dropdown overlay={createDropdownMenu}>
                            <Button shape='circle' type='text' icon={<MoreOutlined />} onClick={(e) => e.stopPropagation()}/>
                        </Dropdown>
                    </Col>
                </Row>
            }
        >
            {subscriptionItems.map(sp => sp)}
        </Menu.SubMenu>
    )
}


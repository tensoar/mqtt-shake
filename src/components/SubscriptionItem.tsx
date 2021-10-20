import { Menu } from "antd";
import React, { useEffect } from "react";
import ControllerEventEmitter from "../lib/event/ControllerEventEmitter";

type SubscriptionProps = {
    subscriptionId: string;
}

export default function SubscriptionItem(props: SubscriptionProps) {

    return (
        <Menu.Item key={props.subscriptionId} style={{paddingLeft: 20}}>
            {props.subscriptionId}
        </Menu.Item>
    )
}

import React from "react";

import Connection from "../lib/entity/Connection";

type ConnectionProps = {
    connection: Connection;
}

export default function ConnectionPane(props: ConnectionProps) {
    const {connection} = props;

    return (
        <div>
            <h3>{connection.id}</h3>
        </div>
    );
}

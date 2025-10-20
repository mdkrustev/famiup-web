import { useEffect, useState } from "react";
import MessageEditor from "./MessageEditor";

export default function () {

    const [value, setValue] = useState<string>('')

    useEffect(() => {
        console.log(value)
    }, [value])
    return (
        <div>
            <h1>Chat</h1>
            <MessageEditor onSend={setValue} onMention={() => console.log('Ready to mention')}/>
        </div>
    )
}
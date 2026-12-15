
import { useEffect, useState } from "react";
import { testBackend } from "./api";

function BackendStatus() {
    const [message, setMessage] = useState("Checking connection...");

    useEffect(() => {
        testBackend().then(setMessage);
    }, []);

    return (
        <div>
            <h3>Backend Connection</h3>
            <p>{message}</p>
        </div>
    );
}

export default BackendStatus;

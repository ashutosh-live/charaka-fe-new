export function encrypt(key: number | string) {
    let encode = window.btoa(`${key}${process.env.ENCRYPTED_STRING}`);
    return (encode);
}

export function decrypt(key: string | undefined) {
    if (key === undefined) {
        return "";
    }
    try {
        let text = window.atob(key);
        if (process.env.ENCRYPTED_STRING && text.includes(process.env.ENCRYPTED_STRING)) {
            return (text.replace(process.env.ENCRYPTED_STRING, ""));
        }
        return "";
    } catch (e) {
        return key;
    }
}

export const decryptNumber = (key: string | undefined) =>{
    const decodeString = decrypt(key);
    return(parseInt(decodeString));
}

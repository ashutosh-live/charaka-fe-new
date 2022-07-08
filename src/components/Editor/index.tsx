import { Editor } from "@tinymce/tinymce-react";
import React from "react";

const TinyMCEEditor = (props: any) =>{
    return(
        <Editor apiKey={process.env.TINY_MCE_API_KEY}
                {...props}/>
    )

}

export const ReadOnlyEditor = (props: any) =>{
    return(
        <Editor {...props}
                apiKey={process.env.TINY_MCE_API_KEY}
                disabled = {true}
                init = {{
                    menubar: false,
                    inline_boundaries: false,
                    statusbar: false,
                    toolbar: false,
                    branding: false,
                    resize: false,
                    readonly: true,
                    selector: 'textarea',  // change this value according to your HTML
                    plugins: 'autoresize',
                    setup: (editor: any) => {
                        editor.on("load", function (e: any) {
                            const element = editor.getContainer();
                            if (element) {
                                element.style.borderWidth = 0;
                                element.style.padding = 0;
                            }
                        });
                    }
                }}/>
    )

}

export default TinyMCEEditor;
import { Editor } from "@tinymce/tinymce-react";

const TinyMCEEditor = (props: any) =>{
    return(
        <Editor apiKey={process.env.TINY_MCE_API_KEY}
                {...props}/>
    )

}

export default TinyMCEEditor;
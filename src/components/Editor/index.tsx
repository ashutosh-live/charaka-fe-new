import { Editor } from "@tinymce/tinymce-react";

const TinyMCEEditor = (props: any) =>{

    const handleChange = (e) =>{

    }
    return(
        <Editor apiKey={process.env.TINY_MCE_API_KEY}
                onEditorChange={handleChange}
                {...props}/>
    )

}

export default TinyMCEEditor;
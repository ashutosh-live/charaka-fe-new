import { FileUploader } from "react-drag-drop-files";
import { ProductFormulationStateInterface, UploadedDocumentView } from "../../../../Pages/Product";
import { LoaderButtonIcon, MessageAlertDiv } from "../../../../helper";
import TinyMCEEditor, { ReadOnlyEditor } from "../../../Editor";
import { MultipleSelectTag, ReactMultiSelectInterface } from "../../../Select";
import * as Images from '../../../../assets/images';

export interface AddOrEditProductFormulationLogDetailsProps {
    state: ProductFormulationStateInterface;
    RemoveDocument: (key: number, newDocument?: boolean) => void;
    handleCommentChange: (comment: any) => void;
    documentUploaded: boolean;
    handleDocument:(files: File[]) => void;
    changeEvent: (event: ReactMultiSelectInterface) => void;
    replacementTags: any;
    handleSubmit: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const AddOrEditProductFormulationLogDetails = ({
    state,
    handleCommentChange,
    documentUploaded,
    RemoveDocument,
    handleDocument,
    changeEvent,
    replacementTags,
    handleSubmit
}: AddOrEditProductFormulationLogDetailsProps) => {
    return (
        <>
            <div className="addTables">
                <div className="form-outline mb-4 position-relative">
                    <label htmlFor="comments">Comments</label>
                    {!state.loading ? (
                        <TinyMCEEditor
                            value={state.comment}
                            init={{
                                height: 250,
                                menubar: false,
                                branding: false,
                                setup: (editor: any) => {
                                    editor.on('focus', function (e: any) {
                                        const element = editor.getContainer();
                                        if (element) {
                                            element.style.borderColor = '#eee';
                                        }
                                    });
                                    // editor.on('blur', function (e: any) {
                                    //   const element = editor.getContainer();
                                    //   if (element) {
                                    //     element.style.borderColor = 'red';
                                    //   }
                                    // });
                                },
                            }}
                            className={`error`}
                            onEditorChange={handleCommentChange}
                        />
                    ) : (
                        <>
                            <ReadOnlyEditor value={state.comment} />
                        </>
                    )}

                    <MessageAlertDiv
                        message={state.commentError}
                        type={'error'}
                    />
                </div>

                <div className="row docS">
                    {documentUploaded && (
                        <div className="col-sm-7">
                            <label htmlFor="Documents">Documents/Images</label>

                            <UploadedDocumentView
                                existingDocuments={state.existingDocuments}
                                newDocuments={state.newDocuments}
                                disabled={state.loading}
                                deletedIds={state.existingDocumentDeletedIds}
                                removeDocument={RemoveDocument}
                            />

                        </div>
                    )}

                    {!state.loading && (
                        <div className={'col-sm-5'}>
                            <div className="form-outline mb-4 position-relative">
                                {!documentUploaded && (
                                    <label htmlFor="Documents">
                                        Documents/Images
                                    </label>
                                )}
                                <div className="dragAndDrop w-100">
                                    <FileUploader
                                        handleChange={handleDocument}
                                        name="file"
                                        multiple={true}
                                        className="form-control"
                                        id={`formFile`}
                                        key={`formFile_${Math.random().toString(4)}`}
                                        types={[
                                            'doc',
                                            'docx',
                                            'odt',
                                            'pdf',
                                            'rtf',
                                            'txt',
                                            'xls',
                                            'xlsx',
                                            'jpg',
                                            'jpeg',
                                            'jfif',
                                            'png',
                                            'webp',
                                            'mp4',
                                            'mov',
                                            'wmv',
                                            'webm',
                                            'mpg',
                                            'mp2',
                                            'mpge',
                                            'mpe',
                                            'mpv',
                                            'video/quicktime'
                                        ]}
                                    >
                                        <label
                                            className="cursor-pointer  combineDocument uploadSec cursor-pointer"
                                            htmlFor="formFile"
                                        >
                                            <img
                                                className="dummy"
                                                src={Images.DocumentCombo}
                                                alt=""
                                            />
                                            <div>
                                                <div className="mt-2">
                                                    Drag and drop documents or images or videos
                                                </div>
                                                <div>
                                                    <span className="">
                                                        Extensions allowed are doc, docx, odt,
                                                        pdf, rtf, txt, xls, xlsx, jpg, jpeg, jfif, png,
                                                        webp, mp4, mov, wmv, webm, mpg, mp2, mpge, mpe, and mpv.
                                                    </span>
                                                </div>
                                            </div>
                                        </label>
                                    </FileUploader>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">
                        Tags
                    </label>
                    <div className="form-group Tag">
                        <MultipleSelectTag
                            disabled={state.loading}
                            placeholder={'Add Tags'}
                            name={'tag'}
                            className={'multi-select-tag'}
                            onChange={changeEvent}
                            value={state.tags}
                            options={replacementTags ?? []}
                        />
                    </div>
                </div>

                <div className="d-flex d-flex justify-content-end align-items-center flex-wrap">
                    <button
                        className="btn-primary ms-3"
                        disabled={state.loading}
                        onClick={handleSubmit}
                    >
                        {state.productFormulationLogId ? 'Update' : 'Submit'}
                        <LoaderButtonIcon loading={state.loading} />
                    </button>
                </div>
            </div>
        </>
    )
}
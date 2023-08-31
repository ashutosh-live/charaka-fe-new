import { ProductFormulationStateInterface, UploadedDocumentView } from "../../../../Pages/Product";
import { ReadOnlyEditor } from "../../../Editor";
import * as Images from '../../../../assets/images';

export interface ViewProductFormulationLogDetailsProps {
    state : ProductFormulationStateInterface;
    toggleValue: (name: string) => void;
    RemoveDocument: (key: number, newDocument?: boolean) => void;
}

export const ViewProductFormulationLogDetails = ({
    state,
    toggleValue,
    RemoveDocument,
}: ViewProductFormulationLogDetailsProps) => {

    return (
        <>
                  <div className="addTables addLogs">
                    <div className="commentSec">
                      Comments
                      <span
                        className="EditICOn cursor-pointer"
                        onClick={() => toggleValue('editForm')}
                        aria-hidden="true"
                      >
                        Edit
                        <img
                          src={Images.EditGreenSvg}
                          className="edit-comment"
                          alt=""
                        />
                      </span>
                    </div>

                    <ReadOnlyEditor value={state.comment} />
                    <label htmlFor="Documents">Documents/Images</label>
                    {state.existingDocuments &&
                      state.existingDocuments.length ? (
                      <UploadedDocumentView
                        existingDocuments={state.existingDocuments}
                        disabled={true}
                        removeDocument={RemoveDocument}
                      />
                    ) : (
                      <div className={'mt-2 mb-4'}>No Document Available.</div>
                    )}

                    <label htmlFor="tags">Tags</label>

                    {state.tags && state.tags.length ? (
                      <ul className="ulTags">
                        {state.tags.map((ingredient: string, key: number) => (
                          <li key={key}>{ingredient}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className={'mt-2'}>No Tags Available.</div>
                    )}
                  </div>
                </>
    )
}
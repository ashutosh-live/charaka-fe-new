import { AddOrEditProductFormulationLogDetails, AddOrEditProductFormulationLogDetailsProps } from "./AddOrEditProductFormulationLogDetails"
import { ViewProductFormulationLogDetails, ViewProductFormulationLogDetailsProps } from "./ViewProductFormulationLogDetails"

interface ProductFormulationLogTabProps extends AddOrEditProductFormulationLogDetailsProps, ViewProductFormulationLogDetailsProps{}

export const ProductFormulationLogTab = ({
    state,
    handleCommentChange,
    documentUploaded,
    RemoveDocument,
    handleDocument,
    changeEvent,
    replacementTags,
    handleSubmit,
    toggleValue,
}: ProductFormulationLogTabProps) => {
    return (
        <div className="additivesList">
            <h4>
                {state.productFormulationLogId && state.productFormulationData
                    ? 'Edit Logs'
                    : 'Add Logs'}
            </h4>

            {state.editForm ? (
                <AddOrEditProductFormulationLogDetails
                    state={state}
                    handleCommentChange={handleCommentChange}
                    documentUploaded={documentUploaded}
                    RemoveDocument={RemoveDocument}
                    handleDocument={handleDocument}
                    changeEvent={changeEvent}
                    replacementTags={replacementTags}
                    handleSubmit={handleSubmit}
                />
            ) : (
                <ViewProductFormulationLogDetails
                    state={state}
                    toggleValue={toggleValue}
                    RemoveDocument={RemoveDocument}
                />
            )}
        </div>
    )
}
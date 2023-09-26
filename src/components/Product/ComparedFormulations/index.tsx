interface ComparedFormulationsProps {
    productId: number;
    encryptedProductId: string;
  }

export const ComparedFormulations = ({
    productId,
    encryptedProductId
}: ComparedFormulationsProps) => {
    return (
        <>
            <h4 className="mt-0">Compared Formulations</h4>
        </>
    )
}
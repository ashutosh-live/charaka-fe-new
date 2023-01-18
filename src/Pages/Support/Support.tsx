import React from 'react'
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
    closeDialog,
    openDialog,
  } from '../../slices';
import {
    ADD_TICKET,
  } from '../../components/DialogComponents';
export const Support = () => {
    const dispatch = useAppDispatch();

    const closeDialogBox = () => {
        dispatch(closeDialog());
      };

    const handleAddTicketModel = (event)=>{
        event.preventDefault()
        dispatch(
          openDialog({
            config: ADD_TICKET,
            options: {
              ingredientName: '',
            },
          })
        );
      }
  return (
    <>
    <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 product-search-header flex-wrap heading">
                            <h2>
                             Tickets
                            </h2>
                            <form className="search-form ms-auto position-relative">
                            <button
                               className="btn-primary ms-3"
                               onClick={()=>handleAddTicketModel(event)}
                            >
                             Add Ticket
                           </button>
                            </form>
                        </div>

                    </div>
                </div>
            </section>
    </>
  )
}

import React from 'react'
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  addTicket,addComments
} from "../../slices";

import {
    closeDialog,
    openDialog,
  } from '../../slices';
import {
    ADD_TICKET,
    VIEW_SUPPORT_MODEL,
  } from '../../components/DialogComponents';
import { Link, useNavigate } from 'react-router-dom';
export const Support = () => {
    const dispatch = useAppDispatch();

    const closeDialogBox = () => {
        dispatch(closeDialog());
      };

    const handleAddTicketModel = (event:any) => {
        event.preventDefault()
        dispatch(
          openDialog({
            config: ADD_TICKET,
            options: {             
              submit: async(data:any)=>{
                // await addTicket(data)
               await dispatch(()=>addTicket(data))
              }
            },
          })
        );
      }

      const viewSupportModel = (event:any,id:number) => {
        event.preventDefault()
        const viewData = data.filter((item)=>{return item.id===id})
        dispatch(
          openDialog({
            config: VIEW_SUPPORT_MODEL,
            options: {
              submit: async(data:string)=>{
                await dispatch(()=>{addComments(data)})
              },
              data:viewData[0],
              id:id
            }
          })
        )
      }  


      const data = [
      {
        id:0,
        title:'This is title 1',
        description:'This is description 1',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:1,
        title:'This is title 2',
        description:'This is description 2',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:2,
        title:'This is title 3',
        description:'This is description 3',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:3,
        title:'This is title 4',
        description:'This is description 4',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:4,
        title:'This is title 5',
        description:'This is description 5',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:5,
        title:'This is title 6',
        description:'This is description 6',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:6,
        title:'This is title 7',
        description:'This is description 7',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:7,
        title:'This is title 8',
        description:'This is description 8',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:8,
        title:'This is title 9',
        description:'This is description 9',
        created_at:'22/02/2023',
        status:'true'
      },
      {
        id:9,
        title:'This is title 10',
        description:'This is description 10',
        created_at:'22/02/2023',
        status:'true'
      },
    ]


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
                                  onClick={(event)=>handleAddTicketModel(event)}
                                >
                                Add Ticket
                                </button>
                            </form>
                        </div>

                      <div>
                        <div className="addTables">
                          <div className="table-responsive">
                            <table className="table table-striped">
                              <thead>
                                <tr>
                                  <th scope="col" className="mw-100px">
                                    Title
                                  </th>
                                  <th scope="col" className="mw-120px">
                                    Description
                                  </th>
                                  <th scope="col" className="mw-120px">
                                    Created_at
                                  </th>
                                  <th scope="col" className="mw-120px">
                                    Status
                                  </th>                                
                                </tr>
                              </thead>
                              <tbody>
                              {data.map((item,i)=>                           
                                <tr key={i}>
                                  <td> <Link to="" onClick={(event)=>viewSupportModel(event,i)}>{item.title}</Link></td>
                                  <td>{item.description}</td>
                                  <td>{item.created_at}</td>
                                  <td>{item.status}</td>
                                </tr>
                              )}                              
                              </tbody>


                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                </div>
      </section>
     </>
    )
  }

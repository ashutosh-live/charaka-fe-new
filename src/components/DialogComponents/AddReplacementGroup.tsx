import { S3PlantImage, TagInput } from '../../helper';
import { useState } from 'react';
import * as Images from '../../assets/images';
import { Link } from 'react-router-dom';

type Props = {
  submit: (tags: string[]) => void;
  close: () => void;
  title: string;
  filteredData: any;
};

const AddReplacementGroup = (props: Props) => {
  const { title, filteredData } = props;
  const { groupData, setGroupData } = useState<object>('');
  const { replacementArray, setReplacementArray } = useState<object[]>([]);

  const handleGroup = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setGroupData({
      ...groupData,
      [event.currentTarget.name]: event.currentTarget.value,
    });
  };
  const onChangeCheckBox = (name: string, value: string) => {
    //setReplacementArray(...replacementArray, { name: value });
    console.log(name, '******', value);
    console.log({ name: value });
  };

  const handleSubmit = () => {
    console.log();
  };

  console.log(replacementArray);
  console.log('*******');
  console.log(groupData);
  return (
    <>
      <h4 className="d-flex align-items-center">
        <img src={Images.PlusCircleSvg} className="me-3 " alt="" /> {title}
      </h4>

      <form className="mt-4">
        <div className="form-outline mb-4 formInput">
          <label className="form-label" htmlFor="form2Example1">
            Group Name
          </label>
          <div className="form-group Tag">
            <input
              type="text"
              id="groupName"
              name="groupName"
              value={''}
              onChange={(e) => handleGroup(e)}
            />
          </div>
          <div>
            <div className="table-responsive">
              <table className="table withoutStrips">
                <thead>
                  <tr>
                    <th scope="col">Select All</th>
                    <th scope="col">Plant name</th>
                    <th scope="col">Part of Plant</th>
                    <th scope="col">Form</th>
                    <th scope="col">Functionalities</th>
                    <th scope="col">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData && filteredData.length > 0 ? (
                    <>
                      {_.map(
                        filteredData,
                        (replacement: any, index: number) => {
                          console.log(replacement);
                          return (
                            <tr key={index}>
                              <td>
                                <input
                                  type="checkbox"
                                  id="plantIds"
                                  name="plantIds"
                                  value={replacement.extractionId}
                                  onChange={(e) =>
                                    onChangeCheckBox(
                                      e.currentTarget.name,
                                      e.currentTarget.value
                                    )
                                  }
                                />
                              </td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="avatarImg">
                                    <S3PlantImage
                                      image={replacement.plantImage}
                                      src={Images.DefaultProduct}
                                      alt=""
                                    />
                                  </div>
                                  <span>{replacement.plantName}</span>
                                </div>
                              </td>
                              <td>{replacement.plantParts}</td>
                              <td>{replacement.plantForm}</td>
                              <td>{replacement.functionalities ?? 'N/A'}</td>
                              <td>
                                <input
                                  type="text"
                                  name="commonName"
                                  value={''}
                                  //   onChange={(e) =>
                                  //     handleFormChange(
                                  //       e,
                                  //       plantsFormData.commonName
                                  //     )
                                  //   }
                                  //   onBlur={handleBlur}
                                />
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </>
                  ) : (
                    <>
                      <tr>
                        <td colSpan={6}>
                          <div
                            className={
                              'd-flex mt-2 justify-content-center align-items-center flex-wrap'
                            }
                          >
                            No Record Present
                          </div>
                        </td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </form>

      <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
        <button
          type="button"
          className="btn btn-primary ms-2"
          onClick={handleSubmit}
        >
          Submit
        </button>
      </div>
    </>
  );
};

export default AddReplacementGroup;

import React, { useEffect, useState } from 'react';
import Select, {
  MultipleSelect,
  ReactSelectInterface,
} from '../../components/Select';
import _, { forEach } from 'lodash';
import Switch from 'react-switch';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  createProduct,
  getProductCategories,
  pushAlertMessage,
} from '../../slices';
import * as Images from '../../assets/images';
import {
  Base64Image,
  encrypt,
  GetCategoryOption,
  GetFoodCategoryOption,
  LoaderButtonIcon,
  MessageAlertDiv,
} from '../../helper';
import { Tooltip } from '@mui/material';
import { getFoodCategories } from '../../slices/foodCategory';
import { useNavigate } from 'react-router-dom';
import {
  createTeamMembers,
  getProductTeamMembers,
  getTeamMemberRoles,
  getUsers,
  productTeamMemberLeadRoleId,
} from '../../slices/productTeamMembers';
import {
  createKPI,
  createSensoryKPI,
  getProductKpi,
  productPrimaryKPIID,
} from '../../slices/productKpis';

interface productStateType {
  image_files: File[];
  image_files_error: string;
  product_name: string;
  product_name_error: string;
  product_category_id: string;
  product_category_id_error: string;
  food_category_id: string;
  food_category_id_error: string;
  product_description: string;
  product_description_error: string;
  loading: boolean;
  defaultImage: number;
  teamMembers: { roleId: number; userId: number }[];
  product_team_lead_user_id: number;
  product_team_lead_user_id_error: string;
  is_test: boolean;
}
interface teamMemberStateType {
  roleId: number;
  userId: number[];
}

interface kpiStateType {
  kpiLevel: number | null;
  kpiListingId: { kpiListingId: number; kpiValue: string; error: string }[];
  kpiLevelError: string
}
interface SensorykpiStateType {
  sensoryEvaluationKPI: string;
  description: object[];
  error: string;
}

export const AddProduct = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [state, setState] = useState<productStateType>({
    image_files: [],
    defaultImage: 0,
    image_files_error: '',
    product_name: '',
    product_name_error: '',
    product_category_id: '',
    product_category_id_error: '',
    food_category_id: '',
    food_category_id_error: '',
    product_description: '',
    product_description_error: '',
    loading: false,
    product_team_lead_user_id: 0,
    product_team_lead_user_id_error: '',
    is_test: false,
  });
  const [teamMembers, setTeamMembers] = useState<teamMemberStateType[]>([]);
  const [kpis, setKPIs] = useState<kpiStateType[]>([]);
  const [kpiError, setKpiError] = useState('');
  const [kpiErrors, setKpiErrors] = useState([]);
  const [teamMemberError, setTeamMemberError] = useState('');
  const [senSoryError, setSensoryError] = useState('');
  const [sensoryKPI, setSensoryKPIs] = useState<SensorykpiStateType[]>([]);

  // const [kpiError, setKpiError] = useState('');

  useEffect(() => {
    async function GetData() {
      await dispatch(getProductCategories());
      await dispatch(getFoodCategories());
      await dispatch(getTeamMemberRoles());
      await dispatch(getUsers());
      await dispatch(getProductKpi());
    }
    GetData();
  }, []);
  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );
  const foodCategories = useAppSelector((state) => state.foodCategories.data);
  const teamMemberRoles = useAppSelector(
    (state) => state.productTeamMembers.roles
  );
  const productTeamMembers = useAppSelector(
    (state) => state.productTeamMembers.data
  );
  const productTeamMembersOptions = GetCategoryOption(productTeamMembers);
  const productTeamMemberRolesOptions = GetCategoryOption(teamMemberRoles);
  const productCategoryOptions = GetCategoryOption(productCategories);
  const foodCategoryOptions = GetFoodCategoryOption(foodCategories);

  const productKPIs = useAppSelector((state) => state.productKpis.kpiListing);
  const productKPIOptions = GetCategoryOption(productKPIs);
  const [filterKpi,setFilterKpiOption] = useState(productKPIOptions)

  const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target;
    if (files) {
      const fileData = _.map(files, (file) => file);
      const fixSizeExceeded = fileData.find((data) => data.size > 20 * 1024000);
      if (fixSizeExceeded) {
        dispatch(
          pushAlertMessage({
            message: 'imageUpload.exceedSizeLimit20mb',
            type: 'error',
          })
        );
        return;
      }
      if ([...state.image_files, ...fileData].length > 10) {
        const remainingCount = 10 - state.image_files.length;
        const remainingFiles = fileData.filter(
          (data, index) => index < remainingCount
        );
        dispatch(
          pushAlertMessage({ message: 'imageUpload.limit10', type: 'error' })
        );
        setState((prevState) => ({
          ...prevState,
          image_files: [...prevState.image_files, ...remainingFiles],
          image_files_error: '',
        }));
      } else {
        setState((prevState) => ({
          ...prevState,
          image_files: [...prevState.image_files, ...fileData],
          image_files_error: '',
        }));
      }
    }
    event.target.files = null;
  };

  const addTeamMember = () => {
    setTeamMembers([...teamMembers, { roleId: 0, userId: [] }]);
  };

  const addKPI = () => {
    setKPIs([
      ...kpis,
      {
        kpiLevel: null,
        kpiListingId: [
          {
            kpiListingId: '',
            kpiValue: '',
            error: '',
          },
        ],
      },
    ]);
  };

  const addSensoryKPI = () => {
    setSensoryKPIs([
      ...sensoryKPI,
      { sensoryEvaluationKPI: '', description: [], error: '' },
    ]);
  };
  const addSensoryKPIChild = (parentIndex: number) => {
    const cloned = [...sensoryKPI];

    cloned[parentIndex]['description'].push({ key: '', value: '', error: '' });

    setSensoryKPIs(cloned);
  };

  const deleteTeamMember = (index: number) => {
    const cloned = [...teamMembers];
    cloned.splice(index, 1);
    setTeamMembers(cloned);
  };

  const deleteKPI = (index: number) => {
    const cloned = [...kpis];
    cloned.splice(index, 1);
    setKPIs(cloned);
    // if (!cloned.some(val => (!val.roleId || !val.userId) || (!val.roleId && !val.userId))) {
    //   setKpiError('')
    // }
    setKpiError('');
  };
  const addKpiChild = (parentIndex: number) => {
    const cloned = [...kpis];
    const parent = cloned[parentIndex];
    const child = {
      kpiListingId: '',
      kpiValue: '',
      error: '',
    };
    if (!parent.kpiListingId) {
      parent.kpiListingId = [];
    }
    parent.kpiListingId.push(child);

    setKPIs(cloned);
  };

  const removeImage = (key: number) => {
    if (state.defaultImage == key) {
      setState((prevState) => ({ ...prevState, defaultImage: 0 }));
    }
    const image_files = [
      ...state.image_files
        .slice(0, key)
        .concat(...state.image_files.slice(key + 1)),
    ];
    setState((prevState) => ({ ...prevState, image_files: image_files }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setState((prevState) => ({
      ...prevState,
      [name]: value,
      [`${name}_error`]: '',
    }));
  };

  const handleSelect = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    setState((prevState) => ({
      ...prevState,
      [name]: value,
      [`${name}_error`]: '',
    }));
  };
  const handleSelectTeam = (e: any, index: number) => {
    setTeamMemberError('');
    const { value, name } = e.target;
    const cloned = [...teamMembers];
    if (name === 'product_team_member_value') {
      if (value.length > 3) {
        setTeamMemberError('There can be max 3 user per-role');
        return;
      }
      cloned.splice(index, 1, {
        roleId: teamMembers[index].roleId,
        userId: value,
      });
    } else {
      cloned[index] = {
        ...cloned[index],
        roleId: value,
      };
    }
    setTeamMembers(cloned);
  };

  const handleSelectKPI = (
    e: ReactSelectInterface,
    index: number,
    field: string
  ) => {
    const { value } = e.target;
    const cloned = [...kpis];
    setKpiError('');
    // if (field === 'kpiListingId') {
    //   const listed = productKPIs.find((val: any) => val.id === value);
    //   if (listed && !listed.is_quantify) {
    //     cloned[index] = {
    //       ...cloned[index],
    //       kpiValue: '',
    //     };
    //   }
    // }

    cloned[index] = {
      ...cloned[index],
      [field]: value,
    };
    setKPIs(cloned);
  };
  const handleChildren = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    parentIndex: number,
    childIndex: number
  ) => {
    const { name, value } = e.target;

    const cloned: {
      kpiLevel: number;
      kpiListingId: { kpiListingId: number; kpiValue: string }[];
    }[] = [...kpis];
    cloned[parentIndex].kpiListingId[childIndex] = {
      ...cloned[parentIndex].kpiListingId[childIndex],
      [name]: value,
    };

    setKPIs(cloned);
  };

  const handleSensoryEvaluation = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    parentIndex: number,
    childIndex: number
  ) => {
    const { name, value } = e.target;
    const cloned = [...sensoryKPI];
    if (name === 'sensoryEvaluationKPI') {
      cloned[parentIndex] = {
        ...cloned[parentIndex],
        sensoryEvaluationKPI: value,
      };
    } else {
      cloned[parentIndex]['description'][childIndex] = {
        ...cloned[parentIndex]['description'][childIndex],
        [name]: value,
      };
    }
    setSensoryKPIs(cloned);
  };
  const deleteSensoryKPIChild = (parentIndex: number, childIndex: number) => {
    const cloned = [...sensoryKPI];
    cloned[parentIndex]['description'].splice(childIndex, 1);
    setSensoryKPIs(cloned);
  };
  const deleteChildrenKPI = (parentIndex: number, childIndex: number) => {
    const cloned = [...kpis];
    cloned[parentIndex].kpiListingId.splice(childIndex, 1);
    setKPIs(cloned);
    setKpiError('');
  };
  const deleteSensoryKPI = (index: number) => {
    const cloned = [...sensoryKPI];
    cloned.splice(index, 1);
    setSensoryKPIs(cloned);
  };

  const renderKPIValueField = (
    value: number,
    index: number,
    childIndex: number
  ) => {
    const listed = productKPIs.find((val: any) => val.id === value);
    if (listed && listed.is_quantify) {
      return (
        <>
          <input
            value={value.kpiValue}
            style={{ width: '100%' }}
            placeholder="KPI value"
            type="text"
            name="kpiValue"
            onBlur={handleFocus}
            onChange={(e) => handleChildren(e, index, childIndex)}
          />
        </>
      );
    }
  };
  const checkValidation = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (!value || value.length === 0) {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
  };
  const handleFocus = (e: any) => {
    const { name, value } = e.target;

    if (name === 'sensoryEvaluationKPI' && value !== '') {
      setSensoryError('');
    }
    const clonedKpis = [...kpis];

    setKPIs(clonedKpis);
  };

  const handleErrorKpis = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const clonedKpis = [...kpis];
    for (let i = 0; i < clonedKpis.length; i++) {
      if (clonedKpis[i].kpiLevel !== null) {
        clonedKpis[i] = { ...clonedKpis[i], kpiLevelError: '' };
      }
    }
    setKPIs(clonedKpis);
  };
  const handleLisitng = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    const clonedKpis = [...kpis];

    for (let i = 0; i < clonedKpis.length; i++) {
      for (let j = 0; j < clonedKpis[i].kpiListingId.length; j++) {
        if (kpis[i].kpiListingId[j].kpiListingId !== '') {
          kpis[i].kpiListingId[j].error = '';
        }
      }
    }

    setKPIs(clonedKpis);
  };

  const resetErrorMessage = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name } = e.target;
    setState((prevState) => ({ ...prevState, [`${name}_error`]: '' }));
  };

  const resetSelectError = (name: string) => {
    setState((prevState) => ({ ...prevState, [`${name}_error`]: `` }));
  };

  const checkSelectValidation = (name: string) => {
    if (!state[name] || state[name] === '') {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
  };

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (validate()) {
      const {
        image_files,
        product_name,
        product_category_id,
        food_category_id,
        product_description,
        is_test,
      } = state;
      const formData = new FormData();
      formData.append('product_name', product_name.trim());
      formData.append('product_category_id', product_category_id);
      formData.append('food_category_id', food_category_id);
      formData.append('is_test', JSON.stringify(is_test));
      formData.append('product_description', product_description.trim());
      image_files &&
        _.map(image_files, async (imageFile: File, index: number) => {
          if (index === state.defaultImage) {
            formData.append(`default_image`, imageFile);
          } else {
            formData.append(`images${index + 1}`, imageFile);
          }
        });
      await setState((prevState) => ({ ...prevState, loading: true }));
      await dispatch(
        createProduct(formData, async (status, response) => {
          if (!status) {
            response.errors &&
              _.map(response.errors, (error) => {
                setState((prevState) => ({
                  ...prevState,
                  [`${error.param}_error`]: error.msg,
                }));
              });
          } else {
            const encryptId = +response.data.id;
            // now save the teams
            const rolesAndIds: {
              team_member_role_id: number;
              user_id: number;
            }[] = [];
            teamMembers.forEach((element) => {
              const { roleId, userId } = element;
              userId.forEach((user) => {
                rolesAndIds.push({
                  team_member_role_id: roleId,
                  user_id: user.value,
                });
              });
            });
            const teamData = {
              teamMembers: [
                {
                  team_member_role_id: productTeamMemberLeadRoleId,
                  user_id: state.product_team_lead_user_id,
                },
                ...rolesAndIds,
              ],
              user_product_id: response.data.id,
            };
            await dispatch(
              createTeamMembers(teamData, async (status, memResponse) => {
                // const kpiData = {
                //   kpi: kpis.map((val: kpiStateType) => {
                //     return { user_product_kpi_lookup_id: val.kpiListingId, kpi_level: val.kpiLevel, kpi_value: val.kpiValue }
                //   }),
                //   user_product_id: response.data.id
                // }
                const kpiIds: any = [];
                kpis.forEach((element) => {
                  const { kpiLevel, kpiListingId } = element;
                  kpiListingId.forEach((ele) => {
                    kpiIds.push({
                      user_product_kpi_lookup_id: ele.kpiListingId,
                      kpi_level: kpiLevel,
                      kpi_value: ele.kpiValue,
                    });
                  });
                });
                const kpiData = {
                  kpi: [...kpiIds],
                  user_product_id: response.data.id,
                };
                const sensoryKPIData = sensoryKPI.map((val) => {
                  return {
                    description: JSON.stringify(
                      val.description.map((desVal) => {
                        delete desVal.error;
                        return desVal;
                      })
                    ),
                    user_product_id: response.data.id,
                    sensory_evaluation_kpi: val.sensoryEvaluationKPI,
                  };
                });
                await dispatch(
                  createSensoryKPI(
                    { sensoryEvaluations: sensoryKPIData },
                    (status, kpiResponse) => {}
                  )
                );
                await dispatch(
                  createKPI(kpiData, (status, kpiResponse) => {
                    navigate(`/uploadLabel/${encryptId}`);
                  })
                );
              })
            );
          }
        })
      );
      await setState((prevState) => ({ ...prevState, loading: false }));
    }
  };

  const markDefaultImage = (id: number) => {
    setState((prevState) => ({ ...prevState, defaultImage: id }));
  };

  const handleIsTestSwitch = (isTested: boolean) => {
    setState((prevState) => ({ ...prevState, is_test: isTested }));
  };

  const validate = () => {
    let error = false;
    setState((prevState) => ({
      ...prevState,
      product_name_error: '',
      product_category_id_error: '',
      food_category_id_error: '',
      product_description_error: '',
      image_files_error: '',
      product_team_lead_user_id_error: '',
    }));
    setTeamMemberError('');
    setKpiError('');
    setSensoryError('')
    // sensory kpi errors
    let sensoryKPIsCloned = [...sensoryKPI];
    if (!sensoryKPIsCloned.length) {
      setSensoryError('Please Enter Sensory Evaluation');
      error = true;
    }
    sensoryKPIsCloned = sensoryKPIsCloned.map((val, index) => {
      if (!val['sensoryEvaluationKPI']) {
        val.error = 'Please enter kpi value';
      } else {
        val.error = '';
      }
      const description = val.description.map((desValue, descIndex) => {
        if (!desValue['key'] || !desValue['value']) {
          desValue.error = `Please enter ${!desValue['key'] ? 'key' : 'value'}`;
        } else {
          desValue.error = '';
        }

        return desValue;
      });
      val.description = description;

      if (val.error !== '') {
        error = true;
      }
      if (val.description.length === 0) {
        error = true;
      }

      for (const descObj of val.description) {
        if (!descObj.key || !descObj.value) {
          error = true;
          break;
        }
      }

      return val;
    });
   
    if (!error) {
      setSensoryKPIs(sensoryKPIsCloned);
    }
    if (state.product_name.trim() === '') {
      setState((prevState) => ({
        ...prevState,
        product_name_error: 'product_name.required',
      }));
      error = true;
    }
    if (!state.product_team_lead_user_id) {
      setState((prevState) => ({
        ...prevState,
        product_team_lead_user_id_error: 'product_team_lead_user_id.required',
      }));
      error = true;
    }
    if (state.product_category_id === '') {
      setState((prevState) => ({
        ...prevState,
        product_category_id_error: 'product_category_id.required',
      }));
      error = true;
    }
    if (state.food_category_id === '') {
      setState((prevState) => ({
        ...prevState,
        food_category_id_error: 'food_category_id.required',
      }));
      error = true;
    }
    if (state.product_description.trim() === '') {
      setState((prevState) => ({
        ...prevState,
        product_description_error: 'product_description.required',
      }));
      error = true;
    }
    if (!state.image_files?.length) {
      setState((prevState) => ({
        ...prevState,
        image_files_error: 'imageFile.required',
      }));
      error = true;
    }
    if (
      teamMembers.some(
        (val) => !val.roleId || !val.userId || (!val.roleId && !val.userId)
      )
    ) {
      setTeamMemberError('Please select team members');
      error = true;
    }
    const primary = kpis.find(
      (val: kpiStateType) => val.kpiLevel === productPrimaryKPIID
    );
 
    const cloned = [...kpis];
    if (!cloned.length) {
      setKpiError('Please select kpis');
      error = true;
    }

    for (let i = 0; i < kpis.length; i++) {
      for (let j = 0; j < kpis[i].kpiListingId.length; j++) {
        const listed = productKPIs.find(
          (val: any) => val.id === kpis[i].kpiListingId[j].kpiListingId
        );
        if (listed && listed.is_quantify && !kpis[i].kpiListingId[j].kpiValue) {
          kpis[i].kpiListingId[j].error =
            'Please enter value for all quantified kpis';
          error = true;
        }
        if (!kpis[i].kpiListingId[j].kpiListingId) {
          kpis[i].kpiListingId[j].error = 'Please enter kpi listing';
          error = true;
        }
      }
    }

    for (let i = 0; i < kpis.length; i++) {
      if (kpis[i].kpiLevel === null) {
        kpis[i] = {
          ...kpis[i],
          kpiLevelError: 'Please select kpiListing level',
        };
      }
      const kpiLevelNotAvailable = kpis.every(kpi => kpi.kpiLevel !== productPrimaryKPIID);
      if(kpiLevelNotAvailable && kpis[i].kpiLevel)
      {
        setKpiError('Please select atleast one primary kpi');
      }
    }
    kpis.map((kpi) => {
      if (!kpi.kpiListingId || kpi.kpiListingId.length === 0) {
        setKpiError('Please select kpiListing');
        error = true;
      }

    });

    return !error;
  };

  const { image_files } = state;
  return (
    <>
      <section className="main-section">
        <div className="container">
          <div className="inner-section">
            <div className="d-flex w-100 mb-3 flex-wrap heading">
              <h2>Add Product</h2>
            </div>

            <form id={'login-form'} role="form">
              <div className="row">
                <div className="col-sm-7 form-section-outer1 add-product-outer">
                  <div className="row">
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="test1">
                          Product Label Name
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Product Label Name"
                          className={`form-control ${
                            state.product_name_error ? 'error' : ''
                          }`}
                          name="product_name"
                          required={true}
                          maxLength={50}
                          disabled={state.loading}
                          onFocus={resetErrorMessage}
                          onBlur={checkValidation}
                          onChange={handleChange}
                          value={state.product_name}
                        />
                        <MessageAlertDiv
                          message={state.product_name_error}
                          type={'error'}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Product Category
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.product_category_id}
                          placeholder={'Select Product Category'}
                          name="product_category_id"
                          onChange={handleSelect}
                          required={true}
                          disabled={state.loading}
                          options={productCategoryOptions}
                          onFocus={() =>
                            resetSelectError('product_category_id')
                          }
                          onBlur={() =>
                            checkSelectValidation('product_category_id')
                          }
                          className={`single-form-select ${
                            state.product_category_id_error ? 'error' : ''
                          }`}
                        />
                        <MessageAlertDiv
                          message={state.product_category_id_error}
                          type={'error'}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Food Category
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.food_category_id}
                          placeholder={'Select Food Category'}
                          name="food_category_id"
                          onChange={handleSelect}
                          required={true}
                          disabled={state.loading}
                          options={foodCategoryOptions}
                          onFocus={() => resetSelectError('food_category_id')}
                          onBlur={() =>
                            checkSelectValidation('food_category_id')
                          }
                          className={`single-form-select ${
                            state.food_category_id_error ? 'error' : ''
                          }`}
                        />
                        <MessageAlertDiv
                          message={state.food_category_id_error}
                          type={'error'}
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Team Lead
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.product_team_lead_user_id}
                          placeholder={'Select Product Lead'}
                          name="product_team_lead_user_id"
                          onChange={handleSelect}
                          required={true}
                          disabled={state.loading}
                          options={productTeamMembersOptions}
                          onFocus={() =>
                            resetSelectError('product_team_lead_user_id')
                          }
                          onBlur={() =>
                            checkSelectValidation('product_team_lead_user_id')
                          }
                          className={`single-form-select ${
                            state.product_team_lead_user_id_error ? 'error' : ''
                          }`}
                        />
                        <MessageAlertDiv
                          message={state.product_team_lead_user_id_error}
                          type={'error'}
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Is Test Product?
                        </label>
                        <Switch
                          onChange={handleIsTestSwitch}
                          checked={state.is_test}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-5 uploadImage uploadImage1">
                  <div className="w-100 Upimg">
                    <input
                      className="form-control"
                      type="file"
                      value=""
                      accept={'image/png, image/jpg, image/jpeg, image/webp'}
                      multiple={true}
                      disabled={state.loading}
                      id="formFile"
                      onChange={uploadImage}
                    />
                    {!(image_files && image_files.length !== 0) ? (
                      <>
                        <label
                          className={`multipleUpload uploadSec ${
                            state.image_files_error ? 'error' : ''
                          } uploadBtn1 cursor-pointer`}
                          htmlFor="formFile"
                        >
                          <img className="dummy" src={Images.DummySvg} alt="" />
                          <div>
                            <span className="mt-2">UPLOAD PHOTOS</span>
                          </div>
                        </label>
                        <MessageAlertDiv
                          message={state.image_files_error}
                          type={'error'}
                        />
                      </>
                    ) : (
                      <div className="multipleUpload">
                        <div className="row">
                          {image_files &&
                            _.map(image_files, (image, key) => (
                              <div className="col-sm-4" key={key}>
                                <div className="multiImg">
                                  <Base64Image
                                    className="fullImg"
                                    src={image}
                                  />
                                  {!state.loading && (
                                    <>
                                      {state.defaultImage == key ? (
                                        <label
                                          htmlFor="test1"
                                          className="markDefaultBtn default-marked"
                                          aria-hidden="true"
                                        >
                                          <img
                                            src={Images.StarGreenSvg}
                                            alt=""
                                          />
                                        </label>
                                      ) : (
                                        <Tooltip title="Mark default Image">
                                          <label
                                            htmlFor="test1"
                                            className="markDefaultBtn"
                                            onClick={() =>
                                              markDefaultImage(key)
                                            }
                                            aria-hidden="true"
                                          >
                                            <img
                                              src={Images.StarOutlineSvg}
                                              alt=""
                                            />
                                          </label>
                                        </Tooltip>
                                      )}
                                      <Tooltip title="Delete Image">
                                        <label
                                          htmlFor="test1"
                                          className="removeBtn"
                                          onClick={() => removeImage(key)}
                                          aria-hidden="true"
                                        >
                                          <img
                                            src={Images.CloseImageIcon}
                                            alt=""
                                          />
                                        </label>
                                      </Tooltip>
                                    </>
                                  )}
                                </div>
                              </div>
                            ))}
                          {image_files.length < 10 && !state.loading && (
                            <div className="col-sm-4">
                              <div className="multiImg">
                                <div className="d-flex align-items-center justify-content-center flex-column">
                                  <Tooltip title="Upload Images">
                                    <label
                                      className="uploadBtn1 cursor-pointer"
                                      htmlFor="formFile"
                                    >
                                      <img
                                        className="dummy"
                                        src={Images.DummySvg}
                                        alt=""
                                      />
                                      <div>
                                        <span className="mt-2">Add More</span>
                                      </div>
                                    </label>
                                  </Tooltip>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    <MessageAlertDiv
                      message={'uploadFile.limit.files10.size20mb'}
                      className={'font-12px'}
                      type={'success'}
                    />
                  </div>
                </div>
                <div className="col-sm-12 mt-3">
                  <div className="col-sm-12">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Product Team Members
                      </label>
                      {teamMembers.map((val, index) => {
                        return (
                          <div className="sensory-container productTeam">
                            <div className="row ">
                              <div className="col-md-5">
                                <Select
                                  value={val.roleId}
                                  placeholder={'Select Role'}
                                  name="product_team_member_role"
                                  onChange={(e) => handleSelectTeam(e, index)}
                                  required={true}
                                  disabled={state.loading}
                                  options={productTeamMemberRolesOptions.filter(
                                    (role) => {
                                      const theOne = teamMembers.find(
                                        (team, teamIndex) =>
                                          team.roleId === role.value &&
                                          teamIndex !== index
                                      );
                                      return (
                                        role.value !==
                                          productTeamMemberLeadRoleId && !theOne
                                      );
                                    }
                                  )}
                                  className={`single-form-select ${
                                    state.food_category_id_error ? 'error' : ''
                                  }`}
                                />
                              </div>
                              <div className="col-md-5">
                                {/* <Select
                                value={val.userId}
                                placeholder={'Select Member'}
                                name="product_team_member_role"
                                onChange={(e) => handleSelectTeam(e, index, 'userId')}
                                required={true}
                                disabled={state.loading}
                                options={productTeamMembersOptions}
                                className={`single-form-select ${state.food_category_id_error ? 'error' : ''
                                  }`}
                              /> */}
                                <MultipleSelect
                                  disabled={state.loading}
                                  placeholder={'Add Members'}
                                  name={'product_team_member_value'}
                                  className={'multi-select-tag'}
                                  onChange={(e) =>
                                    handleSelectTeam(e, index, 'userId')
                                  }
                                  selected={val.userId}
                                  options={productTeamMembersOptions}
                                />
                              </div>
                              <div className="col-md-2">
                                <i
                                  className="fa fa-trash mt-3 hand"
                                  onClick={() => deleteTeamMember(index)}
                                  aria-hidden="true"
                                ></i>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {teamMemberError && (
                        <MessageAlertDiv
                          message={teamMemberError}
                          type={'error'}
                        />
                      )}
                      <button
                        className="btn btn-primary small-btn btn-outline"
                        onClick={addTeamMember}
                        type="button"
                        disabled={
                          teamMemberError ||
                          teamMembers.length === 3 ||
                          teamMembers.some(
                            (val) =>
                              !val.roleId ||
                              !val.userId ||
                              (!val.roleId && !val.userId)
                          )
                        }
                      >
                        <i className="fa-solid fa-plus"></i> Add
                      </button>
                    </div>
                  </div>

                  <div className="col-sm-12">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Sensory Evaluation KPI
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      {sensoryKPI.map((val, index) => {
                        return (
                          <div className="row mb-2 sensory-container">
                            <div className="col-md-3">
                              <input
                                value={val.sensoryEvaluationKPI}
                                style={{ width: '100%' }}
                                placeholder="Attribute"
                                type="text"
                                name="sensoryEvaluationKPI"
                                onFocus={handleFocus}
                                onChange={(e) =>
                                  handleSensoryEvaluation(e, index)
                                }
                              />
                              {val.error && (
                                <MessageAlertDiv
                                  message={val.error}
                                  type={'error'}
                                />
                              )}
                            </div>

                            <div className="col-md-9">
                              <div
                                className={`${
                                  val.description.length ? 'kpibox-outer' : ''
                                }`}
                              >
                                {val.description.map(
                                  (descriptionValue, childIndex) => {
                                    return (
                                      <div className="row kpibox">
                                        <div className="col-md-5">
                                          <input
                                            value={descriptionValue.key}
                                            style={{ width: '100%' }}
                                            placeholder="key (range)"
                                            type="text"
                                            name="key"
                                            onChange={(e) =>
                                              handleSensoryEvaluation(
                                                e,
                                                index,
                                                childIndex
                                              )
                                            }
                                          />
                                        </div>
                                        <div className="col-md-5">
                                          <input
                                            value={descriptionValue.value}
                                            style={{ width: '100%' }}
                                            placeholder="value (description)"
                                            type="text"
                                            name="value"
                                            onChange={(e) =>
                                              handleSensoryEvaluation(
                                                e,
                                                index,
                                                childIndex
                                              )
                                            }
                                          />
                                        </div>
                                        <div className="col-md-2">
                                          <i
                                            className="fa fa-trash mt-3 hand"
                                            onClick={() =>
                                              deleteSensoryKPIChild(
                                                index,
                                                childIndex
                                              )
                                            }
                                            aria-hidden="true"
                                          ></i>
                                        </div>
                                        {descriptionValue.error && (
                                          <MessageAlertDiv
                                            message={descriptionValue.error}
                                            type={'error'}
                                          />
                                        )}
                                      </div>
                                    );
                                  }
                                )}
                              </div>
                              <div className="row">
                                <div className="col-md-12 mt-auto d-flex">
                                  <button
                                    className="btn btn-primary small-btn me-3 btn-outline"
                                    onClick={() => addSensoryKPIChild(index)}
                                    type="button"
                                  >
                                    <i className="fa-solid fa-plus"></i> Add an
                                    Item
                                  </button>
                                  <i
                                    className="fa fa-trash mt-3 hand"
                                    onClick={() => deleteSensoryKPI(index)}
                                    aria-hidden="true"
                                  ></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {senSoryError && (
                        <MessageAlertDiv
                          message={senSoryError}
                          type={'error'}
                        />
                      )}
                      <div className="col-md-4">
                        <button
                          className="btn btn-primary small-btn btn-outline btn-outline"
                          onClick={addSensoryKPI}
                          type="button"
                        >
                          <i className="fa-solid fa-plus"></i> Add Sensory KPI
                        </button>
                        {/* <i className="fa fa-plus mt-3 hand" onClick={() => deleteKPI(index)} aria-hidden="true"></i> */}
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-12">
                    <div className="form-outline formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Product KPIs
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      
                      {kpis.map((val, index) => {
                        return (
                          <div className="row mb-2 sensory-container">
                            <div className="col-md-3">
                              <Select
                                value={val.kpiLevel}
                                placeholder={'Select KPI'}
                                name="kpi_level"
                                onChange={(e) =>
                                  handleSelectKPI(e, index, 'kpiLevel')
                                }
                                required={true}
                                disabled={state.loading}
                                options={[
                                  {
                                    label: 'Primary',
                                    value: 0,
                                  },
                                  {
                                    label: 'Secondary',
                                    value: 1,
                                  },
                                  {
                                    label: 'Tertiary',
                                    value: 2,
                                  },
                                ].filter((obj) => {
                                  const selectedOne = kpis.find(
                                    (kpi) =>
                                      kpi.kpiLevel === obj.value && kpi !== val
                                  );
                                  return !selectedOne || selectedOne === val;
                                })}
                                onBlur={handleErrorKpis}
                                onFocus={handleErrorKpis}
                                className={`single-form-select ${
                                  val.kpiLevelError ? 'error' : ''
                                }`}
                              />

                              {val.kpiLevelError && (
                                <MessageAlertDiv
                                  message={val.kpiLevelError}
                                  type={'error'}
                                />
                              )}
                            </div>
              
                            <div className="col-md-9">
                              <div   className={`${
                                 val.kpiListingId.length ? 'kpibox-outer' : ''
                                }`}>
                                { val.kpiListingId && val.kpiListingId.map((el, childIndex) => {
                             const prevOptions = val.kpiListingId.slice(0, childIndex);
                             const nextOptions = val.kpiListingId.slice(childIndex + 1);
                             const options = productKPIOptions.filter(option => {
                               const notSelectedInPrev = !prevOptions.some(
                                 prevOption => prevOption.kpiListingId === option.value
                               );
                               const notSelectedInNext = !nextOptions.some(
                                 nextOption => nextOption.kpiListingId === option.value
                               );
                               return notSelectedInPrev && notSelectedInNext;
                             });
                                  return (
                                    <div className="row kpibox">
                                      <div className="col-md-5">                                 
                                        <Select
                                          value={el.kpiListingId}
                                          placeholder={'Select KPI'}
                                          name="kpiListingId"
                                          onChange={(e) =>
                                            handleChildren(
                                              e,
                                              index,
                                              childIndex
                                            )
                                          }
                                          required={true}
                                          disabled={state.loading}
                                          options={options}
                                          onBlur={handleLisitng}
                                          className={`single-form-select ${
                                            el.error ? 'error' : ''
                                          }`}
                                        />
                                          {el.error && (
                                          <MessageAlertDiv
                                            message={el.error}
                                            type={'error'}
                                          />
                                        )}
                                      </div>
                                      <div className="col-md-5">
                                        {renderKPIValueField(
                                          el.kpiListingId,
                                          index,
                                          childIndex
                                        )}

                                      
                                      </div>
                                      <div className="col-md-2">
                                      <i
                                          className="fa fa-trash mt-3 hand"
                                          onClick={() =>
                                            deleteChildrenKPI(index, childIndex)
                                          }
                                          aria-hidden="true"
                                        ></i>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="row">
                                <div className="col-md-12 mt-auto d-flex">
                                  <button
                                    className="btn btn-primary small-btn me-3 btn-outline"
                                    onClick={() => addKpiChild(index)}
                                    type="button"
                                  >
                                    <i className="fa-solid fa-plus"></i> Add kpi
                                  </button>
                                  <i className="fa fa-trash mt-3 hand" onClick={() => deleteKPI(index)} aria-hidden="true"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {kpiError && (
                      <MessageAlertDiv message={kpiError} type={'error'} />
                    )}
                   
                    <div className="row mb-2 ">
                      <div className="col-sm-12">
                        <button
                          className="btn btn-primary small-btn btn-outline"
                          onClick={addKPI}
                          type="button"
                          disabled={
                            kpis.length === 3 ||
                            kpis.some((item) => item.kpiLevel === null || item.kpiListingId.some((el)=>!el.kpiListingId ))
                          }
                        >
                          <i className="fa-solid fa-plus"></i> Add
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-12">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Product Description
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      <textarea
                        name="product_description"
                        className={`form-control ${
                          state.product_description_error ? 'error' : ''
                        }`}
                        placeholder="Add Description"
                        onChange={handleChange}
                        disabled={state.loading}
                        onFocus={resetErrorMessage}
                        onBlur={checkValidation}
                        maxLength={5000}
                        value={state.product_description}
                        rows={5}
                      />
                      <MessageAlertDiv
                        message={state.product_description_error}
                        type={'error'}
                      />
                    </div>
                  </div>

                  <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                    <button
                      className="btn-primary"
                      type={'submit'}
                      disabled={state.loading}
                      onClick={handleSubmit}
                    >
                      Next
                      <LoaderButtonIcon loading={state.loading} />
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

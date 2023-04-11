import React, { useEffect, useState } from 'react';
import Select, { ReactSelectInterface } from '../../components/Select';
import _, { clone } from 'lodash';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  addProductImages,
  deleteProductImage,
  getProduct,
  getProductCategories,
  GetProductFormulations,
  GetPlantReplacementGroups,
  ProductWithAdditivesState,
  pushAlertMessage,
  SetProductDefaultImage,
  startAnimation,
  stopAnimation,
  updateProduct,
  UpdateProductInterface,
  UserProductPhotosInterface,
} from '../../slices';
import * as Images from '../../assets/images';
import {
  Base64Image,
  DecodeEntities,
  decryptNumber,
  GetCategoryOption,
  GetFoodCategoryOption,
  LoaderButtonIcon,
  MessageAlertDiv,
  NavigateWithToaster,
  S3ProductImage,
} from '../../helper';
import { Tooltip } from '@mui/material';
import { getFoodCategories } from '../../slices/foodCategory';
import { createTeamMembers, deleteTeamMember, getProductTeamMembersByProductId, getTeamMemberRoles, getUsers, productTeamMemberLeadRoleId, updateTeamMember } from '../../slices/productTeamMembers';
import { createKPI, getKPIByProductId, getProductKpi, productPrimaryKPIID, updateKPI } from '../../slices/productKpis';

interface DefaultImageInterface {
  type: string;
  id: string | number | undefined;
}

interface productDataInterfaceType {
  product_name: string;
  product_category_id: string | number | undefined;
  food_category_id: string | number | undefined;
  product_description: string;
  existing_images: UserProductPhotosInterface[];
  image_files: File[];
  defaultImage: DefaultImageInterface;

}

interface productStateType extends productDataInterfaceType {
  existingImagesDeletedIds: number[];
  image_files_error: string;
  product_name_error: string;
  product_category_id_error: string;
  food_category_id_error: string;
  product_description_error: string;
  loading: boolean;
  defaultImage: DefaultImageInterface;
  defaultImageId: undefined | number;
  product_team_lead_user_id: number,
  product_team_lead_user_id_error: string,
  product_team_lead_id: number
}

interface teamMemberStateType {
  roleId: number, userId: number, id: number
}


interface kpiStateType {
  kpiLevel: number, kpiListingId: number, kpiValue: string | null, isQuantify: number, error: string
}
let distinctUntilChange = null
export const EditProduct = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const productId = decryptNumber(params.product_id);
  let existingProductData = null as any;

  const [state, setState] = useState<productStateType>({
    image_files: [],
    defaultImageId: undefined,
    defaultImage: { type: 'existing', id: undefined },
    existing_images: [],
    existingImagesDeletedIds: [],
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
    product_team_lead_id: 0
  });
  const [teamMembers, setTeamMembers] = useState<teamMemberStateType[]>([])
  const [teamMemberError, setTeamMemberError] = useState('');
  const [kpis, setKPIs] = useState<kpiStateType[]>([])
  const currentUser = useAppSelector((state) => state.auth.userDetails);
  const productData = useAppSelector((state) => state.product.product);
  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );
  const foodCategories = useAppSelector((state) => state.foodCategories.data);
  const productCategoryOptions = GetCategoryOption(productCategories);
  const foodCategoryOptions = GetFoodCategoryOption(foodCategories);

  const teamMemberRoles = useAppSelector((state) => state.productTeamMembers.roles);
  const productTeamMembers = useAppSelector((state) => state.productTeamMembers.data);
  const productTeamMemberData = useAppSelector((state) => state.productTeamMembers.teamMemberData);


  const kpiListing = useAppSelector((state) => state.productKpis.kpiListing);
  const productKPI = useAppSelector((state) => state.productKpis.productKpiData);

  const productTeamMembersOptions = GetCategoryOption(productTeamMembers);
  const productTeamMemberRolesOptions = GetCategoryOption(teamMemberRoles);
  const productKPIListingOptions = GetCategoryOption(kpiListing);
  const [kpiError, setKpiError] = useState('');
  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await dispatch(getProductCategories());
      await dispatch(getFoodCategories());
      await dispatch(
        getProduct(productId, () => navigate('/', { replace: true }))
      );
      await dispatch(GetProductFormulations(productId, () => navigate('/', { replace: true }))
      );
      await dispatch(GetPlantReplacementGroups(productId, () => navigate('/', { replace: true }))
      );
      await dispatch(getTeamMemberRoles());
      await dispatch(getUsers());
      await dispatch(getProductTeamMembersByProductId(productId));
      await dispatch(getKPIByProductId(productId))
      await dispatch(getProductKpi())
      await dispatch(stopAnimation());
    }

    GetData();
  }, []);

  useEffect(() => {
    if (productData !== existingProductData) {
      existingProductData = productData;
      setProductData();
    }
  }, [productData]);

  useEffect(() => {
    if(productTeamMemberData && productTeamMemberData.length) {
      const data = [...productTeamMemberData];
      // check for the lead
      const leadIndex = data.findIndex((val: any) => val.team_member_role_id === productTeamMemberLeadRoleId)
      if(leadIndex !== -1) {
        const [lead] = data.splice(leadIndex, 1);
        setState((prevState) => ({ ...prevState, product_team_lead_user_id: lead.user_id, product_team_lead_id: lead.id }));
      }
      setTeamMembers(data.map(val => {
        return {roleId: val.team_member_role_id, userId: val.user_id, id: val.id}
      }))
    }
  }, [productTeamMemberData])

  useEffect(() => {
    if(productKPI && productKPI.length) {
      const data = [...productKPI];
      // check for the lead
      setKPIs(data.map(val => {
        return {kpiLevel: val.kpi_level, kpiListingId: val.user_product_kpi_lookup_id, kpiValue: val.kpi_value, id: val.id, isQuantify: val.productKPIDetails.is_quantify}
      }))
    }
  }, [productKPI])

  if (isNaN(productId)) {
    return (
      <NavigateWithToaster
        message={'product.invalidId'}
        type={'error'}
        to={'/'}
        replace={true}
      />
    );
  }

  const addKPI = () => {
    setKPIs([...kpis, { kpiLevel: 0, kpiListingId: 0, kpiValue: '', id: 0 }]);
  }

  // const handleSelectKPI = (e: ReactSelectInterface, index: number, field: string) => {
  //   const { value } = e.target;
  //   const cloned = [...kpis];
  //   setKpiError('')
  //   // if (field === 'userId' && cloned[index].roleId || cloned[index].userId && field === 'roleId') {
  //   //   // check for duplicacy
  //   //   let duplicate = null;
  //   //   if (field === 'userId' && cloned[index].roleId) {
  //   //     duplicate = cloned.find(val => val.roleId === cloned[index].roleId && val.userId === value)
  //   //   } else {
  //   //     duplicate = cloned.find(val => val.userId === cloned[index].userId && val.roleId === value)
  //   //   }
  //   //   if (duplicate) {
  //   //     return setTeamMemberError('The entry already exists');
  //   //   }
  //   // }
  //   if (field === 'kpiListingId') {
  //     const listed = kpiListing.find((val: any) => val.id === value)
  //     if (listed && !listed.is_quantify) {
  //       cloned[index] = {
  //         ...cloned[index],
  //         kpiValue: ''
  //       }
  //     }
  //   }
  //   cloned[index] = {
  //     ...cloned[index],
  //     [field]: value
  //   }
  //   setKPIs(cloned);
  // }

  const setProductData = () => {
    if (productData) {
      // if (currentUser && currentUser.id !== productData.user_id) {
      //   dispatch(
      //     pushAlertMessage({
      //       type: 'error',
      //       message: "You don't have permission to edit this product.",
      //     })
      //   );
      //   navigate('/', { replace: true });
      // }
      const productStateData: productDataInterfaceType =
        getProductStateData(productData);
      setState((prevState) => ({ ...prevState, ...productStateData }));
    }
  };

  const getProductStateData = (productData: ProductWithAdditivesState) => {
    const {
      product_name,
      product_category_id,
      food_category_id,
      description,
      product_photos,
    } = productData;
    const existing_images = [] as UserProductPhotosInterface[];
    let defaultId = undefined as number | undefined;
    product_photos &&
      _.map(product_photos, (data) => {
        existing_images.push(data);
        if (data.default_image) {
          defaultId = data.id;
        }
      });
    return {
      product_name: DecodeEntities(product_name),
      product_category_id: product_category_id,
      food_category_id: food_category_id,
      product_description: description,
      existing_images: existing_images,
      defaultImage: { type: 'existing', id: defaultId },
      defaultImageId: defaultId,
      image_files: [],
    };
  };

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
      if ([...state.image_files, ...fileData, ...existing_images].length > 10) {
        const remainingCount =
          10 - [...state.image_files, ...existing_images].length;
        const remainingFiles = fileData.filter(
          (data, index) => index < remainingCount
        );
        setState((prevState) => ({
          ...prevState,
          image_files: [...prevState.image_files, ...remainingFiles],
          image_files_error: '',
        }));
        dispatch(
          pushAlertMessage({ message: 'imageUpload.limit10', type: 'error' })
        );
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
    setTeamMembers([...teamMembers, {roleId: 0, userId: 0, id: 0}]);
  }

  const deleteSelectedTeamMember = async(index: number) => {
    // persist changes
    const cloned = [...teamMembers]
    const deleteFromLocal = () => {
      cloned.splice(index, 1);
      setTeamMembers(cloned);
      if(!cloned.some(val => (!val.roleId || !val.userId) || (!val.roleId && !val.userId))) {
        setTeamMemberError('')
      }
    }
    if(cloned[index].id === 0) {
      return deleteFromLocal();
    }
    await dispatch(startAnimation());
    dispatch(deleteTeamMember(cloned[index].id, async() => {
      deleteFromLocal();
      await dispatch(stopAnimation());
    }))
  }

  const handleSelectTeam = async (e: ReactSelectInterface, index: number, field: string) => {
    const { value } = e.target;
    const cloned = [...teamMembers];
    setTeamMemberError('')
    const item = cloned[index];
    const oneValueAvailable = field === 'userId' && item.roleId || item.userId && field === 'roleId'
    if(oneValueAvailable) {
      // check for duplicacy
      let duplicate = null;
      if(field === 'userId' && item.roleId) {
        duplicate = cloned.find(val => val.roleId === item.roleId && val.userId === value)
      } else {
        duplicate = cloned.find(val => val.userId === item.userId && val.roleId === value)
      }
      if(duplicate) {
        return setTeamMemberError('The entry already exists');
      }
    }
    await dispatch(startAnimation());
    if(item.id) {
      // update
      dispatch(updateTeamMember({id: item.id, user_id: item.userId, team_member_role_id: item.roleId, [field === 'roleId' ? 'team_member_role_id' : 'user_id']: value}, async() => {
        cloned[index] = {
          ...cloned[index],
          [field]: value
        }
        setTeamMembers(cloned);
        await dispatch(stopAnimation());
      }))
    } else {
      // if item ready for retain
      if(oneValueAvailable) {
        const teamData = {
          teamMembers: [
            {team_member_role_id: item.roleId || value, user_id: item.userId || value}
          ],
          user_product_id: productId
        }
        dispatch(createTeamMembers(teamData, async(status, response) => {
          if(status) {
            cloned[index] = {
              ...cloned[index],
              id: response.data[0].id,
              [field]: value,
            }
          }
          setTeamMembers(cloned);
          await dispatch(stopAnimation());
        }))
      } else {
        cloned[index] = {
          ...cloned[index],
          [field]: value
        }
        setTeamMembers(cloned);
        await dispatch(stopAnimation());
      }
    }
  }

  const handleSelectKPI = async (e: ReactSelectInterface, index: number, field: string) => {
    const { value } = e.target;
    const cloned = [...kpis];
    setKpiError('')
    const item = cloned[index];
    let requireKPIValue = null;
    if(field === 'kpiListingId') {
      const listed = kpiListing.find((val: any) => val.id === value)
      requireKPIValue = listed.is_quantify
      if(requireKPIValue) {
        cloned[index] = {
          ...cloned[index],
          isQuantify:1,
          [field]: value
        }
        setKPIs(cloned);
        return
      } else {
        cloned[index] = {
          ...cloned[index],
          isQuantify: 0,
          [field]: value
        }
        setKPIs(cloned);
      }
    } 
    if(!requireKPIValue) {
      item['kpiValue'] = '';
    } else {
      item['isQuantify'] = 1
    }
    const oneValueAvailable = field === 'kpiListingId' ? (requireKPIValue ? !!item.kpiValue :  true) : true
    if(field === 'kpiLevel' && (!item.kpiListingId || !(requireKPIValue ? !!item.kpiValue : true))) {
      cloned[index] = {
        ...cloned[index],
        [field]: value
      }
      setKPIs(cloned);
      return
    }
    await dispatch(startAnimation());
    if(item.id && item.kpiListingId && (requireKPIValue ? !!item.kpiValue :  true)) {
      // update
      dispatch(updateKPI({id: item.id, user_product_id: productId, user_product_kpi_lookup_id: item.kpiListingId, kpi_level: item.kpiLevel, kpi_value: item.kpiValue, [field === 'kpiListingId' ? 'user_product_kpi_lookup_id' : (field === 'kpiLevel' ? 'kpi_level' : 'kpi_value') ]: value}, async() => {
        cloned[index] = {
          ...cloned[index],
          [field]: value
        }
        setKPIs(cloned);
        await dispatch(stopAnimation());
      }))
    } else {
      // if item ready for retain
      if(oneValueAvailable) {
        const teamData = {
          kpi: [
            {
              "user_product_kpi_lookup_id": item.kpiListingId,
              "kpi_level": item.kpiLevel,
              "kpi_value": item.kpiValue
            }
          ],
          user_product_id: productId
        }
        dispatch(createKPI(teamData, async(status, response) => {
          if(status) {
            cloned[index] = {
              ...cloned[index],
              id: response.data[0].id,
              [field]: value,
            }
          }
          setKPIs(cloned);
          await dispatch(stopAnimation());
        }))
      } 
      else {
        cloned[index] = {
          ...cloned[index],
          [field]: value
        }
        setKPIs(cloned);
        await dispatch(stopAnimation());
      }
    }
  }
  const removeImage = (key: number, defaultImage: boolean) => {
    const image_files = [
      ...state.image_files
        .slice(0, key)
        .concat(...state.image_files.slice(key + 1)),
    ];
    if (defaultImage) {
      if (state.existing_images.length > 0) {
        markDefaultImage('existing', state.existing_images[0].id);
      } else {
        markDefaultImage('new', 0);
      }
    }
    setState((prevState) => ({ ...prevState, image_files: image_files }));
  };

  const markDefaultImage = (
    type: 'existing' | 'new',
    id: number | string | undefined
  ) => {
    setState((prevState) => ({ ...prevState, defaultImage: { type, id } }));
  };

  const removeExistingImage = (
    key: number,
    id: number,
    defaultImage: boolean
  ) => {
    const existing_images = [
      ...state.existing_images
        .slice(0, key)
        .concat(...state.existing_images.slice(key + 1)),
    ];
    if (defaultImage) {
      if (existing_images.length > 0) {
        markDefaultImage('existing', existing_images[0].id);
      } else {
        markDefaultImage('new', 0);
      }
    }
    setState((prevState) => ({
      ...prevState,
      existing_images: existing_images,
      existingImagesDeletedIds: [...state.existingImagesDeletedIds, id],
    }));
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

  const debounceKPIValue = (e, index) => {
    e.persist()
    const value = e.target.value
    const cloned = [...kpis];
    cloned[index] = {
      ...cloned[index],
      kpiValue: value
    }
    setKPIs(cloned)
    if(value === '') {return} 
    if(distinctUntilChange) {
      clearTimeout(distinctUntilChange)
      distinctUntilChange = null;
    }
    distinctUntilChange = setTimeout(() => {
      handleSelectKPI(e, index, 'kpiValue')
      distinctUntilChange = null;
    }, 900)
  }
  const renderKPIValueField = (value: kpiStateType, index: number) => {
    const listed = kpis[index]
    if (listed && listed.isQuantify) {
      return <div className="col-md-4">

        <input value={value.kpiValue} style={{ width: '100%' }} placeholder="KPI value" type="text" name="kpiValue" onChange={(e) => debounceKPIValue(e, index)} />
      </div>
    }
  }

  const handleSelect = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    setState((prevState) => ({
      ...prevState,
      [name]: value,
      [`${name}_error`]: '',
    }));
  };

  const checkValidation = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (value.length === 0) {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
  };

  const checkSelectValidation = (name: string) => {
    if (!state[name] || state[name] === '') {
      setState((prevState) => ({
        ...prevState,
        [`${name}_error`]: `${name}.required`,
      }));
    }
  };

  const resetErrorMessage = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name } = e.target;
    setState((prevState) => ({ ...prevState, [`${name}_error`]: '' }));
  };

  const startLoading = () => {
    setState((prevState) => ({ ...prevState, loading: true }));
  };

  const stopLoading = () => {
    setState((prevState) => ({ ...prevState, loading: false }));
  };

  const handleUpdateProduct = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();

    await UpdateData('productDetail');
  };

  const handleEditIngredientProduct = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    await UpdateData('uploadLabel');
  };

  const UpdateData = async (redirectTo: string) => {
    if (!validate() || !productId) return null;
    const ImageDataChanged = ValidateImageDataChanged(),
      ProductDataChanged = validateChanges(),
      DefaultImageChanged = validateDefaultImageChange();
      
      if(state.product_team_lead_id)
      {
        await dispatch(
        updateTeamMember({id: state.product_team_lead_id, user_id: state.product_team_lead_user_id, team_member_role_id: 1}, () => {
      }))} else {
        const teamData = {
          teamMembers: [
              {
                team_member_role_id: productTeamMemberLeadRoleId,
                user_id: state.product_team_lead_user_id
              },
          ],
          user_product_id: productId
        }
        await (dispatch(createTeamMembers(teamData, (status, response) => {
        })))
      }
    if (ImageDataChanged || ProductDataChanged || DefaultImageChanged) {
      if (DefaultImageChanged) {
        startLoading();
        const onlyDefaultImageChanged = !(
          ImageDataChanged || ProductDataChanged
        );
        await dispatch(
          SetProductDefaultImage(
            productId,
            { image_id: state.defaultImage.id },
            onlyDefaultImageChanged,
            (response: any) => {
              if (!!response.status && onlyDefaultImageChanged) {
                navigateToProduct(redirectTo, true);
                stopLoading();
              }
            }
          )
        );
      }

      if (ImageDataChanged) {
        const { existingImagesDeletedIds, image_files, defaultImage } = state;
        startLoading();
        const newImageUploaded = image_files && image_files.length > 0;
        if (existingImagesDeletedIds.length > 0) {
          await dispatch(
            deleteProductImage(
              { product_id: productId, image_ids: existingImagesDeletedIds },
              !newImageUploaded,
              (response: any) => {
                if (!!response.status && !newImageUploaded) {
                  navigateToProduct(redirectTo, true);
                  stopLoading();
                }
              }
            )
          );
        }
        if (image_files && image_files.length > 0) {
          let newImagesParams = new FormData();
          _.map(image_files, async (imageFile: File, index: number) => {
            if (defaultImage.type === 'new' && defaultImage.id == index) {
              newImagesParams.append(`default_image`, imageFile);
            } else {
              newImagesParams.append(`images${index + 1}`, imageFile);
            }
          });
          await dispatch(
            addProductImages(
              { id: productId, imageParams: newImagesParams },
              !ProductDataChanged,
              (response: any) => {
                if (!!response.status && !ProductDataChanged) {
                  navigateToProduct(redirectTo, true);
                  stopLoading();
                }
              }
            )
          );
        }
      }
      if (ProductDataChanged) {
        const {
          product_name,
          product_category_id,
          food_category_id,
          product_description,
        } = state;
        startLoading();
        const paramsData: UpdateProductInterface = {
          product_name: product_name.trim(),
          product_category_id: product_category_id,
          food_category_id: food_category_id,
          product_description: product_description.trim(),
        };
        await dispatch(
          updateProduct(
            productId,
            paramsData,
            async(status: boolean, response: any) => {
              if (!status) {
                response.errors &&
                  _.map(response.errors, (error) => {
                    setState((prevState) => ({
                      ...prevState,
                      [`${error.param}_error`]: error.msg,
                    }));
                  });
              } else {
                navigateToProduct(redirectTo, true);
              }
            }
          )
        );
      }
      stopLoading();
    } else {
      navigateToProduct(redirectTo, true);
    }
  };

  const navigateToUploadLabel = (replace?: boolean) => {
    const { product_id: encryptedProductId } = params;
    navigate(`/uploadLabel/${encryptedProductId}`, { replace: !!replace });
  };

  const navigateToProduct = (url: string, replace?: boolean) => {
    const { product_id: encryptedProductId } = params;
    navigate(`/${url}/${encryptedProductId}`, { replace: !!replace });
  };

  const ValidateImageDataChanged = () => {
    const { existingImagesDeletedIds, image_files } = state;
    return existingImagesDeletedIds.length > 0 || image_files.length > 0;
  };

  const validateDefaultImageChange = () => {
    const { defaultImage, defaultImageId } = state;
    return (
      defaultImage.type === 'existing' && defaultImage.id != defaultImageId
    );
  };

  const validateChanges = () => {
    if (!productData) return false;
    const {
      product_name,
      product_category_id,
      food_category_id,
      product_description,
    } = state;
    const productStateData: productDataInterfaceType =
      getProductStateData(productData);
    if (product_name.trim() !== productStateData.product_name.trim()) {
      return true;
    }
    if (
      product_description.trim() !== productStateData.product_description.trim()
    ) {
      return true;
    }
    if (product_category_id !== productStateData.product_category_id) {
      return true;
    }
    if (food_category_id !== productStateData.food_category_id) {
      return true;
    }
    return false;
  };

  const validate = (statelessKPI: kpiStateType[] | null = null) => {
    let error = false;
    const kpi = statelessKPI || kpis
    setState((prevState) => ({
      ...prevState,
      product_name_error: '',
      product_category_id_error: '',
      food_category_id_error: '',
      product_description_error: '',
      image_files_error: '',
      product_team_lead_user_id_error: ''
    }));
    setTeamMemberError('');
    setKpiError('')
    const cloned = [...kpi].map(val => {
      return {...val, error: ''}
    })
    setKPIs(cloned);
    if (state.product_name.length === 0) {
      setState((prevState) => ({
        ...prevState,
        product_name_error: 'product_name.required',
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
    if (state.product_description.length === 0) {
      setState((prevState) => ({
        ...prevState,
        product_description_error: 'product_description.required',
      }));
      error = true;
    }
    if (!state.image_files?.length && !state.existing_images?.length) {
      setState((prevState) => ({
        ...prevState,
        image_files_error: 'imageFile.required',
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
    if(teamMembers.some(val => (!val.roleId || !val.userId) || (!val.roleId && !val.userId))) {
      setTeamMemberError('Please select team members')
      error = true;
    }
    const primary = kpi.find((val: kpiStateType) => val.kpiLevel === productPrimaryKPIID);
    if(!primary) {
      setKpiError('Please select atleast one primary kpi')
      error = true;
    }
    for (let i = 0; i < cloned.length; i++) {
      if(!cloned[i].kpiListingId) {
        cloned[i].error = 'Please select kpi'
      }
      const listed = kpiListing.find((val: any) => val.id === kpi[i].kpiListingId)
      if (listed && listed.is_quantify && !kpi[i].kpiValue) {
        cloned[i].error = 'Please enter value for quantified kpi';
        error = true;
      }
    }
    return !error;
  };

  function goBack() {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(`/uploadLabel/${params.product_id}`);
    }
  }

  const { image_files, existing_images } = state;
  return (
    <>
      <section className="main-section">
        <div className="container">
          <div className="inner-section">
            <div className="d-flex w-100 mb-3 flex-wrap heading">
              <h2>
                <span
                  onClick={goBack}
                  className={state.loading ? 'disabled' : 'cursor-pointer'}
                  aria-hidden="true"
                >
                  <img src={Images.ChevronLeftSvg} className="me-3" alt="" />
                </span>
                Edit Product
              </h2>
            </div>

            <form id={'login-form'} role="form">
              <div className="row">
                <div className="col-sm-5 uploadImage uploadImage1">
                  <input
                    className="form-control"
                    type="file"
                    value=""
                    accept={'image/png, image/jpg, image/jpeg, image/webp'}
                    multiple={true}
                    id="formFile"
                    onChange={uploadImage}
                  />

                  {!(
                    (image_files && image_files.length !== 0) ||
                    (existing_images && existing_images.length !== 0)
                  ) ? (
                    <>
                      <div
                        className={`multipleUpload uploadSec ${
                          state.image_files_error ? 'error' : ''
                        }`}
                      >
                        <label
                          className="uploadBtn1 cursor-pointer"
                          htmlFor="formFile"
                        >
                          <img className="dummy" src={Images.DummySvg} alt="" />
                          <div>
                            <span className="mt-2">UPLOAD PHOTOS</span>
                          </div>
                        </label>
                      </div>
                      <MessageAlertDiv
                        message={state.image_files_error}
                        type={'error'}
                      />
                    </>
                  ) : (
                    <div className="multipleUpload">
                      <div className="row">
                        {existing_images &&
                          _.map(existing_images, (image, key) => {
                            const defaultImage =
                              state.defaultImage.type === 'existing' &&
                              state.defaultImage.id == image.id;
                            return (
                              <div className="col-sm-4" key={key}>
                                <div className="multiImg">
                                  <S3ProductImage
                                    image={image}
                                    className="fullImg"
                                    alt=""
                                  />
                                  {!state.loading && (
                                    <>
                                      {defaultImage ? (
                                        <label
                                          htmlFor="test1"
                                          className={`markDefaultBtn default-marked`}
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
                                            className={`markDefaultBtn default-unmarked`}
                                            onClick={() =>
                                              markDefaultImage(
                                                'existing',
                                                image.id
                                              )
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
                                          onClick={() =>
                                            removeExistingImage(
                                              key,
                                              image.id,
                                              defaultImage
                                            )
                                          }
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
                            );
                          })}
                        {image_files &&
                          _.map(image_files, (image, key) => {
                            const defaultImage =
                              state.defaultImage.type === 'new' &&
                              state.defaultImage.id == key;
                            return (
                              <div className="col-sm-4" key={key}>
                                <div className="multiImg">
                                  <Base64Image
                                    className="fullImg"
                                    src={image}
                                  />
                                  {!state.loading && (
                                    <>
                                      {defaultImage ? (
                                        <label
                                          htmlFor="test1"
                                          className={`markDefaultBtn default-marked`}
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
                                            aria-hidden="true"
                                            className={`markDefaultBtn default-unmarked`}
                                            onClick={() =>
                                              markDefaultImage('new', key)
                                            }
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
                                          aria-hidden="true"
                                          className="removeBtn"
                                          onClick={() =>
                                            removeImage(key, defaultImage)
                                          }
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
                            );
                          })}
                        {existing_images.length + image_files.length < 10 &&
                          !state.loading && (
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

                <div className="col-sm-7 form-section-outer1">
                  <div className="row">
                    <div className="col-sm-6">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="test1">
                          Product Label Name
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <input
                          type="text"
                          placeholder="Enter Product Name"
                          className={`form-control ${
                            state.product_name_error ? 'error' : ''
                          }`}
                          name="product_name"
                          required={true}
                          maxLength={50}
                          onBlur={checkValidation}
                          onFocus={resetErrorMessage}
                          onChange={handleChange}
                          disabled={state.loading}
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
                          name="product_category_id"
                          onChange={handleSelect}
                          onBlur={checkValidation}
                          onFocus={resetErrorMessage}
                          required={true}
                          disabled={state.loading}
                          options={productCategoryOptions}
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
                          name="food_category_id"
                          onChange={handleSelect}
                          onBlur={checkValidation}
                          onFocus={resetErrorMessage}
                          required={true}
                          disabled={state.loading}
                          options={foodCategoryOptions}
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
                          Product Lead
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        <Select
                          value={state.product_team_lead_user_id}
                          placeholder={'Select Product Lead'}
                          name="product_team_lead_user_id"
                          onChange={handleSelect}
                          onBlur={() => checkSelectValidation('product_team_lead_user_id')}
                          required={true}
                          disabled={state.loading}
                          options={productTeamMembersOptions}
                          onFocus={resetErrorMessage}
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


                    <div className="col-sm-12">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Product Team Members
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        {teamMembers.map((val, index) => {
                          return <div className="row mb-2">
                            <div className="col-sm-5">

                          <Select
                            value={val.roleId}
                            placeholder={'Select Role'}
                            name="product_team_member_role"
                            onChange={(e) => handleSelectTeam(e, index, 'roleId')}
                            required={true}
                            disabled={state.loading}
                            options={productTeamMemberRolesOptions.filter(val => val.value !== productTeamMemberLeadRoleId)}
                            className={`single-form-select ${
                              state.food_category_id_error ? 'error' : ''
                            }`}
                          />
                            </div>
                            <div className="col-sm-5">

                          <Select
                            value={val.userId}
                            placeholder={'Select Member'}
                            name="product_team_member"
                            onChange={(e) => handleSelectTeam(e, index, 'userId')}
                            required={true}
                            disabled={state.loading}
                            options={productTeamMembersOptions}
                            className={`single-form-select ${
                              state.food_category_id_error ? 'error' : ''
                            }`}
                            />
                            </div>
                            <div className="col-sm-2">
                            <i className="fa fa-trash mt-3 hand" onClick={() => deleteSelectedTeamMember(index)} aria-hidden="true"></i>
                            </div>
                          </div>
                        })}
                        {teamMemberError && 
                        <MessageAlertDiv
                        message={teamMemberError}
                        type={'error'}
                      />}
                      <br />
                      <button onClick={addTeamMember} type="button" disabled={teamMemberError || teamMembers.some(val => !val.roleId || !val.userId)}>
                        Add <i className="fa-solid fa-plus"></i>
                        </button>
                      </div>
                    </div>

                    <div className="col-sm-12">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Product KPIs
                          <b className="text-danger m-lg-1">*</b>
                        </label>
                        {kpis.map((val, index) => {
                          return <div className="row mb-2">
                            <div className="col-md-3">

                              <Select
                                value={val.kpiLevel}
                                placeholder={'Select KPI'}
                                name="kpi_level"
                                onChange={(e) => handleSelectKPI(e, index, 'kpiLevel')}
                                required={true}
                                disabled={state.loading}
                                options={[
                                  {
                                    label: 'Primary',
                                    value: 0
                                  },
                                  {
                                    label: 'Secondary',
                                    value: 1
                                  },
                                  {
                                    label: 'Ternary',
                                    value: 2
                                  }
                                ]}
                              />
                            </div>

                            <div className="col-md-3">
                              <Select
                                value={val.kpiListingId}
                                placeholder={'Select KPI'}
                                name="kpi"
                                onChange={(e) => handleSelectKPI(e, index, 'kpiListingId')}
                                required={true}
                                disabled={state.loading}
                                options={productKPIListingOptions}
                              />
                            </div>
                            {
                              renderKPIValueField(val, index)
                            }
                            {/* <div className="col-md-2">

                              <i className="fa fa-trash mt-3 hand" onClick={() => deleteKPI(index)} aria-hidden="true"></i>
                            </div> */}
                            {val.error &&
                          <MessageAlertDiv
                            message={val.error}
                            type={'error'}
                          />}
                          </div>
                        })}
                        {kpiError &&
                          <MessageAlertDiv
                            message={kpiError}
                            type={'error'}
                          />}
                        <br />
                        <button onClick={addKPI} type="button">
                          Add <i className="fa-solid fa-plus"></i>
                        </button>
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
                          onFocus={resetErrorMessage}
                          onBlur={checkValidation}
                          disabled={state.loading}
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
                        onClick={
                          !(
                            location.state &&
                            location.state.fromUploadLabelScreen
                          )
                            ? handleUpdateProduct
                            : handleEditIngredientProduct
                        }
                        className="btn-primary  ms-3 mb-2 "
                        disabled={state.loading}
                      >
                        Update
                        <LoaderButtonIcon loading={state.loading} />
                      </button>
                      {!(
                        location.state && location.state.fromUploadLabelScreen
                      ) && (
                        <button
                          onClick={handleEditIngredientProduct}
                          className="btn-outline ms-3 mb-2 "
                          disabled={state.loading}
                        >
                          Edit Ingredients
                          <LoaderButtonIcon loading={state.loading} />
                        </button>
                      )}
                    </div>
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

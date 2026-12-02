import './ModalDirecciones.css';
import { useEffect, useState } from 'react';
import GeoApiService from '../../../../_shared_/controllers/servicios/GeoApiService.js';
import ClienteService from '../../../../_shared_/controllers/servicios/ClienteService.js';
import useStore from '../../../../../_shared_/controllers/hooks/zustandState/zustandGlobalState.Hook.js';

export default function ModalDirecciones({ indiceEdicion, direccionEditar }) {
        const [provincias, setProvincias] = useState([]);
    const [poblaciones, setPoblaciones] = useState([]);
    const [codigoProvincia, setCodigoProvincia] = useState('');
    const [municipioSeleccionado, setMunicipioSeleccionado] = useState('');
    const [errorGeoApi, setErrorGeoApi] = useState('');
    const [errorGuardado, setErrorGuardado] = useState('');
    const cliente = useStore((state) => state.cliente);
    const setCliente = useStore((state) => state.setCliente);

    useEffect(() => {
        const modal = document.getElementById('modalDirecciones');
        if (!modal) return;

        const cargarProvincias = async () => {
            setErrorGeoApi('');
            setErrorGuardado('');
            setCodigoProvincia('');
            setMunicipioSeleccionado('');
            setPoblaciones([]);

            ['nombre', 'apellidos', 'empresa', 'nifcif', 'telefono', 'direccionNumero', 'datosAdicionales', 'cp', 'pais']
                .forEach((id) => {
                    document.getElementById(id).value = direccionEditar?.[id] || '';
                });
            document.getElementById('checkEnvio').checked = Boolean(direccionEditar?.checkEnvio);
            document.querySelectorAll('input[name="inlineRadioOptions"]').forEach((radio) => {
                radio.checked = radio.value === (direccionEditar?.tipoFacturacion || '');
            });

            try {
                const listaProvincias = await GeoApiService.getProvincias();
                setProvincias(listaProvincias);
                if (direccionEditar) {
                    const codigo = direccionEditar.codigoProvincia
                        || listaProvincias.find((provincia) => provincia.PRO === direccionEditar.provincia)?.CPRO
                        || '';
                    setCodigoProvincia(codigo);
                    if (codigo) {
                        setPoblaciones(await GeoApiService.getPoblaciones(codigo));
                        setMunicipioSeleccionado(direccionEditar.municipio || '');
                    }
                }
            } catch (error) {
                setErrorGeoApi(error.message);
            }
        };

        modal.addEventListener('shown.bs.modal', cargarProvincias);
        return () => modal.removeEventListener('shown.bs.modal', cargarProvincias);
    }, [direccionEditar]);

    async function handleProvinciaChange(event) {
        const codProv = event.target.value;
        setCodigoProvincia(codProv);
        setMunicipioSeleccionado('');
        setPoblaciones([]);
        setErrorGeoApi('');

        if (!codProv) return;

        try {
            const resultado = await GeoApiService.getPoblaciones(codProv);
            setPoblaciones(resultado);
            console.log('Campos de población:', Object.keys(resultado[0] || {}));
        } catch (error) {
            setErrorGeoApi(error.message);
        }
    }

    async function handleGuardar() {
        setErrorGuardado('');

        const camposObligatorios = [
            'nombre', 'apellidos', 'nifcif', 'telefono',
            'direccionNumero', 'datosAdicionales', 'provincia',
            'municipio', 'cp', 'pais'
        ];
        if (camposObligatorios.some((id) => !document.getElementById(id).value.trim())) {
            setErrorGuardado('Rellena todos los campos obligatorios.');
            return;
        }
        if (!cliente || !cliente._id) {
            setErrorGuardado('No se encontró el cliente de la sesión.');
            return;
        }

        const provinciaSelect = document.getElementById('provincia');
        const tipoFacturacion = document.querySelector('input[name="inlineRadioOptions"]:checked');
        const direccionNueva = {
            tipoFacturacion: tipoFacturacion ? tipoFacturacion.value : '',
            nombre: document.getElementById('nombre').value.trim(),
            apellidos: document.getElementById('apellidos').value.trim(),
            empresa: document.getElementById('empresa').value.trim(),
            nifcif: document.getElementById('nifcif').value.trim(),
            telefono: document.getElementById('telefono').value.trim(),
            direccionNumero: document.getElementById('direccionNumero').value.trim(),
            datosAdicionales: document.getElementById('datosAdicionales').value.trim(),
            codigoProvincia: provinciaSelect.value,
            provincia: provinciaSelect.selectedOptions[0].textContent.trim(),
            municipio: document.getElementById('municipio').value,
            cp: document.getElementById('cp').value.trim(),
            pais: document.getElementById('pais').value.trim(),
            checkEnvio: document.getElementById('checkEnvio').checked
        };
        const direccionesActualizadas = [...(cliente.direcciones || [])];
        if (indiceEdicion === null) direccionesActualizadas.push(direccionNueva);
        else direccionesActualizadas[indiceEdicion] = direccionNueva;
        const respuesta = await ClienteService.actualizarDirecciones(
            cliente._id,
            direccionesActualizadas
        );

        if (!respuesta) {
            setErrorGuardado('El servidor no pudo guardar la dirección.');
            return;
        }

        setCliente({ direcciones: direccionesActualizadas });
        const modal = window.bootstrap.Modal.getInstance(
            document.getElementById('modalDirecciones')
        );
        if (modal) modal.hide();
    }

    return (
        <div  className='modal fade' id='modalDirecciones' data-bs-backdrop='static' data-bs-keyboard='false' tabIndex='-1' aria-labelledby='modalDireccionesLabel' aria-hidden='true'>
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content">
                    <div className='modal-header'>
                        <h2 className='modal-title fs-5' id='modalDireccionesLabel'>Añadir/Editar dirección envio -- Añadir/Editar datos de facturación</h2>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className='modal-body'>
                        <div className='container'>
                            { /* 
                                ---------------------- esta fila solo aparece si estamos añadiendo/editando dirección de facturación ---------------------- 
                                - si seleccionas Particular o Autonomo pides el NIF junto con el nombre y apellidos
                                - si seleccionas Empresa pides el CIF junto con el nombre de la empresa
                                ----------------------------------------------------------------------------------------------------------------------------
                                */ }
                            <div className='row mt-3 mb-3'>
                                <div className='col-12'>
                                        {
                                            ["Particular", "Autonomo", "Empresa"].map((label, index) => (
                                                <div key={index} className="form-check form-check-inline">
                                                    <input className="form-check-input" type="radio" name="inlineRadioOptions" id={`inlineRadio${index}`} value={label} />
                                                    <label className="form-check-label" htmlFor={`inlineRadio${index}`}>{label}</label>
                                                </div>
                                            ))
                                        }
                                </div>
                            </div>
                            {/* ------------------------------------------------------------------------------------------------------------------------------ */}
                            
                            <div className='row'>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="nombre" className="form-label">Nombre<em> *</em></label>
                                        <input type="text" className="form-control" id="nombre"  />
                                    </div>
                                </div>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="apellidos" className="form-label">Apellidos<em> *</em></label>
                                        <input type="text" className="form-control" id="apellidos" />
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-12'>
                                    <div className="mb-3">
                                        <label htmlFor="empresa" className="form-label">Empresa</label>
                                        <input type="text" className="form-control" id="empresa" />
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="nifcif" className="form-label">NIF/CIF<em> *</em></label>
                                        <input type="text" className="form-control" id="nifcif" />
                                    </div>
                                </div>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="telefono" className="form-label">Telefono<em> *</em></label>
                                        <input type="text" className="form-control" id="telefono" />
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-12'>
                                    <div className="mb-3">
                                        <label htmlFor="direccionNumero" className="form-label">Direccion  y número<em> *</em></label>
                                        <input type="text" className="form-control" id="direccionNumero" />
                                    </div>
                                </div>
                            </div>
                            <div className='row'>
                                <div className='col-md-12'>
                                    <div className="mb-3">
                                        <label htmlFor="datosAdicionales" className="form-label">Datos adicionales (piso, puerta, escalera...)<em> *</em></label>
                                        <input type="text" className="form-control" id="datosAdicionales" />
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="provincia" className="form-label">Provincia:<em> *</em></label>
                                       <select className="form-select" id="provincia" value={codigoProvincia} onChange={handleProvinciaChange}>
                                            <option value="">Selecciona una provincia</option>
                                            {provincias.map((provincia) => (
                                                <option key={provincia.CPRO} value={provincia.CPRO}>
                                                    {provincia.PRO}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="municipio" className="form-label">Población:<em> *</em></label>
                                        <select className="form-select" id="municipio" value={municipioSeleccionado} onChange={(event) => setMunicipioSeleccionado(event.target.value)} disabled={!codigoProvincia}>
                                            <option value="">Selecciona una población</option>
                                            {poblaciones.map((poblacion) => (
                                                <option key={poblacion._id} value={poblacion.POB}>
                                                    {poblacion.POB}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>


                            <div className='row'>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="cp" className="form-label">Codigo Postal<em> *</em></label>
                                        <input type="text" className="form-control" id="cp" />
                                    </div>
                                </div>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="pais" className="form-label">Pais<em> *</em></label>
                                        <input type="text" className="form-control" id="pais" />
                                    </div>
                                </div>
                            </div>


                            <div className='row'>
                                <div className='col-md-12'>
                                    <div className="form-check form-check-inline">
                                        <input className="form-check-input" type="checkbox" value="" id="checkEnvio" style={{opacity: 1, display: 'flex', alignItems: 'center'}} />
                                        <label className="form-check-label" htmlFor="checkEnvio">
                                            Marcar como predeterminada (para futuras compras)
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {errorGuardado && (
                                <div className="alert alert-danger" role="alert">
                                    {errorGuardado}
                                </div>
                            )}

                            <div className='row mt-4'>
                                <div className='col-md-12 d-flex justify-content-end mb-4'>
                                    <button type="button" className="btn btn-outline-secondary me-2" data-bs-dismiss="modal" >Cancelar</button>
                                    <button type="button" className="btn pccomponentes-primary" onClick={handleGuardar}>Guardar</button>
                                </div>
                            </div>                        

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

}
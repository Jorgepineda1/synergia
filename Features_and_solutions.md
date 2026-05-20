Este md es para describir las problematicas a tratar en los diferentes modulos, con el fin de que tu como agente los corrijas, teniendo en cuenta contextos previos de hisotrias de usuario y funcionalidades descritas

# Jefe de Area

* Ventana de proceso de onboarding

  * En el detalle de un proceso de onboarding, en la sección gestionar etapa del proceso al hacer click en culminar proceso la ventana no es un modal. Además esta sección de gestionar estapa es muy poco intuitiva y mala en terminos de UX/UI, combina la funcionalidad con la sección de seguimiento del proceso solo deja esa, puedes dejarla como seguimiento y gestión del proceso o algo así, el caso es que la funcionalidad iría más alineada si dando click en una etapa del proceso se logra gestionar el proceso de onboarding, podría indicarsele al usuario con un hover en cada etapa que es clicable, además cada vez que se haga click debe haber un modal de confimación, este componente modal ya existe, buscalo y usalo.
  * En la sección de seguimineto del proceso dice gestión operativa, cambiala a gestión de onboarding.
  * Un seguimiento del proceso también debe darse de baja o estar culminado cuando todas las solicitudes automaticas fueron respondidas por los respectivos operadores de area a los que se envió
* Falta modales de loading en todo el modulo cada que se ejecuta una acción implementalos
* Las consultas están demoradas, esto es debido a la db? respondeme
* Otra cuestión importante sucede con el proceso de onboarding, los items y las solicitudes

  * Resulta que según las instrucciones de la empresa, hay especificaciones generales como uniformes y demás implementos generales, pero hay especificos, como computadores, elementos de mantenimiento y demás. Por lo que el jefe inmediato debería llenar simplemente items, ir agregando items necesarios para cada proceso y tener la opción de guardarlo como plantilla para ese cargo, para futuras ocuacuones, segun el tipo de item, deberían dispararse formularios, como lo explica en handoff. Es decir, el jefe se le selecciona la plantilla automatica por cargo, si existe, o tiene la posibilidad de guardar los cambios en la plantilla si existe con nuevos items o eliminandolos o si no existe guardarla para futuras ocaciones
  * Siguiendo el hilo anterior, el jefe también necesito un menu con una sección diferente para editar estas plantillas con filtros por cargo, como eje principal de visualización, al seleccionar el cargo se desprende el hisotirco de plantilals hechas, ediciones que puede hacer, desactivar o activarlas. Esto también lo puede hacer el admin, la diferencia es que el jefe tendría acceso solo a las plantillas de su area que le corresponden, si hay varios jefes, todos comparten las mismas plantillas, el admin tiene la opcion de ver todas las plantillas por todas las areas.
  * Una vez se guarde las plantillas o se llenen los formularios correspondientes de lo necesario y los items estén preparados para seguir con el proceso, el jefe deberá clickar un boton abajo del formulario que diga Relizar solicitud y el estado del proceso se cambia a en curso y se disparan las solicitudes a los operadores a de area correspondientes
* Para la creación de items, coje el contexto del handoff pero te aviso que es algo parecido a las plantillas, el formulario para la creación de estos items tratalo como un modal, para uqe no ocupe mucho espacio en el formulario original de las plantillas con los items
* Verifica que los colores del modo oscuro estén correctos hay iconos o cosas que no se cambian, quedan en negro y no se ven bien.

  # Admin
* Genera el menu y la vista para las plantillas, también para los items, donde estos sean modificables y tengan todo lo necesario para que sean vistas funcionales.
* Debe de haber un aviso a la hora de crear un usuario operador de area y ya hay uno por ese area, ya que solo puede exitir uno por area, debido a que este y solo este es el encargado de reponder las solicitudes de su area. EL backend está preparado para soltar errores por si esto pasa, pero en el front debería existir un aviso en rojo cuando se trate de hacer o con un modal. Si ya existe este modal de error cuando se dispara la request de crear un user, simplemente cambia el error explicando la situación.

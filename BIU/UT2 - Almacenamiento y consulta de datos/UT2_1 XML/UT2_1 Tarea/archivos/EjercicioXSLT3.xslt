<?xml version="1.0" encoding="UTF-8"?>
<!-- 3 Presentación de todos los datos
     Creen una plantilla XSLT que genere un fichero .html en el que se muestren 
     todos los datos de cada ciclo formativo con una presentación cuidada, 
     utilizando encabezados, párrafos y listas. -->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
  <xsl:template match="/">
    <html>
      <h1>Formación Profesional</h1>
        <xsl:apply-templates />
    </html>  
  </xsl:template>
  <xsl:template match="ciclos">
    <h2>Ciclos Formativos</h2>
    <xsl:apply-templates />
  </xsl:template>
  <xsl:template match="ciclo">
    <h3><xsl:value-of select="nombre"/></h3>
    <dl>
      <dt>Código</dt>
      <dd><xsl:value-of select="@id"/></dd>
      <dt>Grado</dt>
      <dd><xsl:value-of select="grado"/></dd>
      <dt>Año del drecto</dt>
      <dd><xsl:value-of select="decretoTitulo/@año"/></dd>
    </dl>
  </xsl:template>
  <xsl:template match="cursos_especializacion">
    <h2>Cursos de Especialización</h2>
    <xsl:apply-templates />
  </xsl:template>
  <xsl:template match="curso_especializacion">
    <h3><xsl:value-of select="nombre"/></h3>
    <dl>
      <dt>Código</dt>
      <dd><xsl:value-of select="@id"/></dd>
      <dt>Año del drecto</dt>
      <dd><xsl:value-of select="decretoTitulo/@año"/></dd>
      <dt>Acceso desde:</dt>
      <dd>
        <ul><xsl:apply-templates /></ul>
      </dd>
    </dl>
  </xsl:template>
  <xsl:template match="ciclo_previo">
    <xsl:value-of select="ciclo_previo"/>
  </xsl:template>
</xsl:stylesheet>